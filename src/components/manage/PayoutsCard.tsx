/**
 * Settings > Billing on the live backend: real Stripe payout status from the
 * stripe-connect function. Payment readiness is the same flag stripe-checkout
 * requires (the studio can receive a payout), not just "details submitted".
 */
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/backend";
import { payoutState, type PayoutStatus } from "@/lib/hosted/payouts";
import { CreditCard, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

/** Express accounts open through a one-time Stripe link, not the platform dashboard. */

export function PayoutsCard() {
  const { t } = useTranslation("manage");
  const { toast } = useToast();
  const [status, setStatus] = useState<PayoutStatus | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await api.invoke<PayoutStatus>("stripe-connect", { action: "status" });
      if (!cancelled) setStatus({ connected: Boolean(data?.connected), chargesEnabled: Boolean(data?.chargesEnabled) });
    })();
    return () => { cancelled = true; };
  }, []);

  const state = payoutState(status);

  const openStripe = async (action: "start" | "dashboard") => {
    setBusy(true);
    const { data, error } = await api.invoke<{ url?: string }>("stripe-connect", { action });
    setBusy(false);
    if (error || !data?.url) {
      toast({
        title: action === "dashboard" ? t("payouts.openStripeFailed") : t("payouts.openSetupFailed"),
        description: error?.message ?? t("payouts.tryAgainSoon"),
        variant: "destructive",
      });
      return;
    }
    if (action === "dashboard") {
      window.open(data.url, "_blank", "noopener,noreferrer");
      return;
    }
    window.location.href = data.url;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {t("payouts.title")}
          {state.kind === "ready" && <Badge variant="secondary">{t("payouts.badgeReady")}</Badge>}
          {state.kind === "pending" && <Badge variant="outline">{t("payouts.badgePending")}</Badge>}
        </CardTitle>
        <CardDescription>{t("payouts.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="p-4 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CreditCard className="h-6 w-6 text-muted-foreground shrink-0" />
            <p className="text-sm text-muted-foreground">{t(`payouts.messages.${state.kind === "not_started" ? "not_started" : state.kind}`)}</p>
          </div>
          {state.kind === "ready" ? (
            <Button variant="outline" onClick={() => openStripe("dashboard")} disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 me-2 animate-spin" />}
              {t("payouts.openStripe")}
            </Button>
          ) : (
            <Button onClick={() => openStripe("start")} disabled={busy || state.kind === "loading"}>
              {busy && <Loader2 className="h-4 w-4 me-2 animate-spin" />}
              {state.kind === "pending" ? t("payouts.finishInStripe") : t("payouts.setUpPayouts")}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
