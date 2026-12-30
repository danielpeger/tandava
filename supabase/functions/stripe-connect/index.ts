/**
 * Stripe Connect Onboarding (Supabase Edge Function)
 *
 * Links a studio to its own Stripe account so checkout can pay it out.
 * Accounts are created with Accounts v2 as recipients: checkout uses
 * destination charges, so the studio receives transfers and Stripe hosts an
 * Express onboarding form. Actions:
 *
 *   { action: "start" }     — create (or reuse) the studio's Stripe account and
 *                             return an Account Link URL to Stripe's hosted
 *                             onboarding. The browser redirects there and Stripe
 *                             sends the owner back to /manage/onboarding.
 *   { action: "status" }    — re-check the account with Stripe and persist
 *                             stripe_onboarding_complete + wizard progress.
 *                             Called when the owner returns from Stripe.
 *   { action: "dashboard" } — one-time link to the studio's Express dashboard.
 *
 * Auth: the caller's JWT must belong to the studio's owner.
 *
 * Deploy: supabase functions deploy stripe-connect
 * Secrets:
 *   supabase secrets set STRIPE_SECRET_KEY=sk_...
 *   supabase secrets set APP_URL=https://yourstudio.com   # for return links
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14?target=deno";

const stripeKey = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const appUrl = Deno.env.get("APP_URL") ?? "http://localhost:8080";
const STRIPE_V2_VERSION = "2026-11-18.preview";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function stripeV2(method: string, path: string, body?: unknown): Promise<Record<string, unknown>> {
  const res = await fetch(`https://api.stripe.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      "Stripe-Version": STRIPE_V2_VERSION,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({})) as { error?: { message?: string } };
  if (!res.ok) {
    const message = typeof data?.error?.message === "string"
      ? data.error.message
      : `Stripe ${path} failed (${res.status})`;
    throw new Error(message);
  }
  return data as Record<string, unknown>;
}

/** Two-letter country for the connected account. Location first, then the platform account. */
async function connectedCountry(
  db: ReturnType<typeof createClient>,
  stripe: Stripe,
  studioId: string,
): Promise<string> {
  const { data: locations } = await db
    .from("locations")
    .select("country")
    .eq("studio_id", studioId)
    .limit(5);
  for (const row of (locations ?? []) as Array<{ country?: string | null }>) {
    const raw = String(row.country ?? "").trim();
    if (/^[A-Za-z]{2}$/.test(raw)) return raw.toUpperCase();
  }
  const platform = await stripe.accounts.retrieve();
  return (platform.country ?? "US").toUpperCase();
}

function transferStatus(account: Record<string, unknown>): string | undefined {
  const configuration = account.configuration as { recipient?: { capabilities?: { stripe_balance?: { stripe_transfers?: { status?: string } } } } } | undefined;
  return configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers?.status;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!stripeKey) {
    return json({ error: "Stripe is not configured on this deployment (set STRIPE_SECRET_KEY)" }, 501);
  }

  const stripe = new Stripe(stripeKey, { apiVersion: "2024-06-20" });

  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error: userErr } = await userClient.auth.getUser();
  if (userErr || !user) return json({ error: "Not authenticated" }, 401);

  let payload: { action?: string };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  const action = String(payload.action ?? "start");

  const db = createClient(supabaseUrl, serviceKey);

  // Deactivated staff retain their auth account, but lose studio access.
  const { data: ownerRow } = await db
    .from("studio_staff")
    .select("studio_id")
    .eq("profile_id", user.id)
    .eq("role", "owner")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();
  if (!ownerRow) return json({ error: "No studio found for this account" }, 403);
  const studioId = ownerRow.studio_id as string;

  const { data: studio, error: studioErr } = await db
    .from("studios")
    .select("id, name, email, stripe_account_id, stripe_onboarding_complete")
    .eq("id", studioId)
    .single();
  if (studioErr || !studio) return json({ error: studioErr?.message ?? "Studio not found" }, 500);

  try {
    if (action === "start") {
      let accountId = studio.stripe_account_id as string | null;
      if (!accountId) {
        const country = await connectedCountry(db as ReturnType<typeof createClient>, stripe, studioId);
        const account = await stripeV2("POST", "/v2/core/accounts", {
          contact_email: studio.email ?? user.email ?? undefined,
          display_name: studio.name,
          metadata: { studio_id: studioId },
          identity: { country: country.toLowerCase() },
          dashboard: "express",
          defaults: {
            responsibilities: {
              fees_collector: "application",
              losses_collector: "application",
            },
          },
          configuration: {
            recipient: {
              capabilities: {
                stripe_balance: {
                  stripe_transfers: { requested: true },
                },
              },
            },
          },
        });
        accountId = String(account.id ?? "");
        if (!accountId) throw new Error("Stripe did not return an account id");
        await db.from("studios").update({ stripe_account_id: accountId }).eq("id", studioId);
      }

      const link = await stripeV2("POST", "/v2/core/account_links", {
        account: accountId,
        use_case: {
          type: "account_onboarding",
          account_onboarding: {
            configurations: ["recipient"],
            refresh_url: `${appUrl}/manage/onboarding?stripe=refresh`,
            return_url: `${appUrl}/manage/onboarding?stripe=return`,
          },
        },
      });
      return json({ ok: true, url: link.url });
    }

    if (action === "dashboard") {
      if (!studio.stripe_account_id) return json({ error: "Payouts are not set up yet" }, 400);
      const link = await stripeV2("POST", "/v2/core/account_links", {
        account: studio.stripe_account_id,
        use_case: {
          type: "account_dashboard",
          account_dashboard: {
            configurations: ["recipient"],
            refresh_url: `${appUrl}/manage/settings`,
          },
        },
      });
      return json({ ok: true, url: link.url });
    }

    if (action === "status") {
      if (!studio.stripe_account_id) {
        return json({ ok: true, connected: false });
      }
      const account = await stripe.accounts.retrieve(studio.stripe_account_id);
      const connected = Boolean(account.details_submitted);
      let chargesEnabled = Boolean(account.charges_enabled) || account.capabilities?.transfers === "active";
      if (!chargesEnabled) {
        try {
          const v2 = await stripeV2(
            "GET",
            `/v2/core/accounts/${studio.stripe_account_id}?include=configuration.recipient`,
          );
          chargesEnabled = transferStatus(v2) === "active";
        } catch (err) {
          console.error("[stripe-connect] v2 capability check failed:", err);
        }
      }

      // Checkout routes money only when this flag is true. For a recipient
      // account that flag is the transfers capability, not charges_enabled.
      await db.from("studios")
        .update({ stripe_charges_enabled: chargesEnabled })
        .eq("id", studioId);

      if (connected && !studio.stripe_onboarding_complete) {
        await db.from("studios")
          .update({ stripe_onboarding_complete: true })
          .eq("id", studioId);

        const { data: onboarding } = await db
          .from("studio_onboarding")
          .select("id, completed_steps")
          .eq("studio_id", studioId)
          .maybeSingle();
        if (onboarding) {
          const steps = new Set<string>(onboarding.completed_steps ?? []);
          steps.add("stripe");
          await db.from("studio_onboarding")
            .update({ completed_steps: [...steps], has_stripe: true })
            .eq("id", onboarding.id);
        }
      }

      return json({
        ok: true,
        connected,
        chargesEnabled,
        detailsSubmitted: Boolean(account.details_submitted),
      });
    }

    return json({ error: `Unknown action "${action}"` }, 400);
  } catch (err) {
    console.error("[stripe-connect] error:", err);
    return json({ error: (err as Error).message ?? "Stripe Connect request failed" }, 500);
  }
});
