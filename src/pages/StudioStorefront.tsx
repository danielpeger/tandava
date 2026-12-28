/**
 * Public Studio Storefront — /s/:slug
 *
 * A studio's real public page: profile, class offerings, pricing,
 * and upcoming schedule, fetched by slug from the public RPCs
 * (get_studio_storefront + get_public_schedule). No login required.
 *
 * This is the slug-driven storefront the host-based-tenancy plan depends on
 * (docs/architecture/MULTI_TENANCY.md): once per-studio subdomains land, a
 * resolved subdomain simply renders this component for the matched studio.
 *
 * Gating: the RPC returns data only when studios.page_live = true (00038), so a
 * private or unknown slug lands on the neutral "not available" state below.
 */

import { ClassTime } from "@/components/time/ClassTime";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { trackVisit } from "@/lib/analytics/session";
import { hasPermission } from "@/types/roles";
import { workspacePath } from "@/lib/homeMode";
import { isSingleStudioDeployment } from "@/lib/singleStudio";
import { productName, showPlatformCredit } from "@/lib/brand";
import { offersSignUp } from "@/lib/native/platform";
import { useStudioStorefront, usePublicSchedule } from "@/hooks/useBooking";
import { isBackendConfigured } from "@/lib/backend";
import { formatPrice } from "@/lib/reference-data";
import { SEOHead } from "@/components/seo/SEOHead";
import { PurchaseButton } from "@/components/booking/PurchaseButton";
import { CheckoutTermsNote } from "@/components/legal/CheckoutTermsNote";
import { LEGAL_LINKS } from "@/content/legal";
import { authHref } from "@/lib/authReturn";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import {
  Calendar,
  Clock,
  Flame,
  MapPin,
  ArrowRight,
  Loader2,
} from "lucide-react";

const CYCLE_KEYS = new Set(["weekly", "monthly", "quarterly", "annual"]);

const LEVEL_KEYS: Record<string, string> = {
  beginner: "levels.beginner",
  all: "levels.allLevels",
  all_levels: "levels.allLevels",
  "all levels": "levels.allLevels",
  intermediate: "levels.intermediate",
  advanced: "levels.advanced",
};

function levelLabel(level: string, translate: (key: string) => string): string {
  const key = LEVEL_KEYS[level.trim().toLowerCase()];
  return key ? translate(key) : level;
}

/** Signed-in visitors get their workspace link instead of auth CTAs. */
function useStorefrontSession() {
  const { user, profile, isLoading, permissions } = useAuth();
  const signedIn = Boolean(user && profile);
  const canManage = hasPermission(permissions, "studio.manage_schedule");
  const workspaceHref = canManage
    ? "/manage"
    : workspacePath("workspace-member", isSingleStudioDeployment());
  const workspaceLabel = canManage
    ? "userMenu.studioManager"
    : "nav.mySchedule";
  return { signedIn, isLoading, workspaceHref, workspaceLabel };
}

export default function StudioStorefront({
  slug: slugProp,
}: { slug?: string } = {}) {
  const { t } = useTranslation("common");
  const session = useStorefrontSession();
  const params = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  // Slug comes from the route (/s/:slug) or, on a studio subdomain, the host.
  const slug = slugProp ?? params.slug;
  const { data: storefront, isLoading, isError } = useStudioStorefront(slug);
  const { data: schedule } = usePublicSchedule(slug);
  // Sign-ups from this page come back here and carry the studio, so the
  // marketing choice on the form is recorded for this studio (PRD-027).
  const studioHome = slug ? `/s/${encodeURIComponent(slug)}` : "/";
  const registerHref = slug
    ? `/auth/register?next=${encodeURIComponent(studioHome)}`
    : "/auth/register";
  const loginHref = slug
    ? `/auth/login?next=${encodeURIComponent(studioHome)}`
    : "/auth/login";

  // First-party visit capture (PRD-024): which link, post or site sent them here.
  useEffect(() => {
    if (slug && isBackendConfigured()) void trackVisit(slug, "storefront");
  }, [slug]);

  // Storefronts read from the live backend; the demo build has none.
  if (!isBackendConfigured()) {
    return (
      <Shell>
        <Empty
          title={t("pages.studioStorefront.studioPagesAreLiveOnly")}
          body={t("pages.studioStorefront.demoOnlyBody")}
        />
      </Shell>
    );
  }

  if (isLoading) {
    return (
      <Shell>
        <div className="flex items-center justify-center py-32 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      </Shell>
    );
  }

  // Null = slug didn't match a studio with a live booking page.
  if (isError || !storefront) {
    return (
      <Shell>
        <Empty
          title={t("pages.studioStorefront.studioNotAvailable")}
          body={t("pages.studioStorefront.notPublicBody")}
        />
      </Shell>
    );
  }

  const { studio, offerings, memberships, packs } = storefront;
  const accent = studio.primary_color || undefined;
  const currency = studio.currency || "USD";
  const all = schedule ?? [];
  const selectedId = searchParams.get("class");
  // Hero sign-up links return the visitor to the class they came for, not just the studio.
  const returnTo = selectedId
    ? `/s/${slug}?class=${encodeURIComponent(selectedId)}`
    : `/s/${slug}`;
  const selected = selectedId
    ? all.find((c) => String(c.occurrence_id) === selectedId)
    : undefined;
  // Keep the class the visitor picked on Discover visible, even past the first six.
  const upcoming = selected
    ? [selected, ...all.filter((c) => c !== selected).slice(0, 5)]
    : all.slice(0, 6);

  return (
    <Shell
      studioName={studio.name}
      accent={accent}
      registerHref={registerHref}
      loginHref={loginHref}
      session={session}
    >
      <SEOHead
        title={t("pages.studioStorefront.seoTitle", { studio: studio.name })}
        description={
          studio.description ??
          t("pages.studioStorefront.seoDescription", { studio: studio.name })
        }
        canonical={`/s/${studio.slug}`}
      />

      {/* Hero */}
      <section className="my-8 py-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          {studio.name}
        </h1>
        {studio.description && (
          <p className="mt-3 max-w-2xl text-muted-foreground leading-relaxed">
            {studio.description}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {session.signedIn ? (
            <Button
              asChild
              size="lg"
              style={accent ? { backgroundColor: accent } : undefined}
            >
              <Link to={session.workspaceHref}>
                {t(session.workspaceLabel)}
                <ArrowRight className="ms-2 h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <></>
          )}
        </div>
      </section>

      {/* Offerings */}
      {offerings.length > 0 && (
        <Section title={t("pages.studioStorefront.offerings")}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {offerings.map((o) => (
              <Card key={o.id} className="h-full">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-medium">{o.name}</h3>
                    {o.is_heated && (
                      <Badge variant="secondary" className="text-[10px] gap-1">
                        <Flame className="h-3 w-3" />
                        {t("schedule:heated")}
                      </Badge>
                    )}
                  </div>
                  {o.description && (
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {o.description}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {o.level && <span>{levelLabel(o.level, t)}</span>}
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {t("units.min", { count: o.duration_minutes })}
                    </span>
                    {o.drop_in_price_cents != null && (
                      <span className="font-medium text-foreground">
                        {t("pages.studioStorefront.dropIn", {
                          price: formatPrice(o.drop_in_price_cents, currency),
                        })}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {/* Upcoming schedule */}
      {upcoming.length > 0 && (
        <Section title={t("pages.studioStorefront.upcomingClasses")}>
          <div className="grid gap-2">
            {upcoming.map((c) => {
              return (
                <Card
                  key={c.occurrence_id}
                  className={c === selected ? "ring-2 ring-primary" : undefined}
                >
                  <CardContent className="p-3 sm:p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">
                        {c.offering_name}
                      </p>
                      {/* Studio time, never the viewer's device clock (a Hawaii
                          class viewed from Austin was showing Austin times).
                          The visitor's own time shows underneath when it differs. */}
                      <p className="text-xs text-muted-foreground">
                        <ClassTime
                          compact
                          startsAt={c.starts_at}
                          endsAt={c.ends_at}
                          studioTimeZone={c.studio_timezone}
                        />
                      </p>
                      {(c.teacher_name || c.location_name) && (
                        <p className="text-xs text-muted-foreground truncate">
                          {[c.teacher_name, c.location_name]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                    {/* Express Booking (PRD-020): straight to a one-step form,
                        not to registration. Asking a first-time visitor to make
                        an account before they can book is the drop-off this
                        feature exists to remove. The page explains itself when a
                        studio has express booking turned off. */}
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                    >
                      <Link to={`/s/${slug}/book/${c.occurrence_id}`}>
                        {t("booking:book")}
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </Section>
      )}

      {/* Pricing */}
      {(memberships.length > 0 || packs.length > 0) && (
        <Section title={t("pages.studioStorefront.membershipPricing")}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {memberships.map((m) => (
              <Card key={m.id} className="h-full">
                <CardContent className="p-5">
                  <p className="text-sm text-muted-foreground">{m.name}</p>
                  <p className="mt-1 text-2xl font-bold">
                    {formatPrice(m.price_cents, currency)}
                    <span className="text-sm font-normal text-muted-foreground">
                      {" "}
                      /{" "}
                      {CYCLE_KEYS.has(m.billing_cycle)
                        ? t(`pages.studioStorefront.cycle.${m.billing_cycle}`)
                        : m.billing_cycle}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {m.classes_per_cycle == null
                      ? t("pages.studioStorefront.unlimitedClasses")
                      : t("pages.studioStorefront.classesPerCycle", {
                          count: m.classes_per_cycle,
                        })}
                  </p>
                  {m.purchase_scope === "in_person" && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {t(
                        "pages.studioStorefront.inPersonClassesOnlyOnlineClassesAndRecordings",
                      )}
                    </p>
                  )}
                  <PurchaseButton
                    kind="membership"
                    purchaseScope={m.purchase_scope}
                    studioId={studio.id}
                    studioSlug={studio.slug}
                    itemId={m.id}
                    label={t("pages.studioStorefront.getStarted")}
                    style={accent ? { backgroundColor: accent } : undefined}
                  />
                </CardContent>
              </Card>
            ))}
            {packs.map((p) => (
              <Card key={p.id} className="h-full">
                <CardContent className="p-5">
                  <p className="text-sm text-muted-foreground">{p.name}</p>
                  <p className="mt-1 text-2xl font-bold">
                    {formatPrice(p.price_cents, currency)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("pages.studioStorefront.packSummary", {
                      count: p.class_count,
                      days: p.validity_days,
                    })}
                  </p>
                  {p.purchase_scope === "in_person" && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {t(
                        "pages.studioStorefront.inPersonClassesOnlyOnlineClassesAndRecordings",
                      )}
                    </p>
                  )}
                  <PurchaseButton
                    kind="class_pack"
                    purchaseScope={p.purchase_scope}
                    studioId={studio.id}
                    studioSlug={studio.slug}
                    itemId={p.id}
                    label={t("pages.studioStorefront.buyPack")}
                    variant="outline"
                  />
                </CardContent>
              </Card>
            ))}
          </div>
          <CheckoutTermsNote className="mt-3" />
        </Section>
      )}

      {offerings.length === 0 &&
        upcoming.length === 0 &&
        memberships.length === 0 &&
        packs.length === 0 && (
          <Empty
            title={t("pages.studioStorefront.comingSoon")}
            body={t("pages.studioStorefront.comingSoonBody", {
              studio: studio.name,
            })}
          />
        )}
    </Shell>
  );
}

type StorefrontSession = ReturnType<typeof useStorefrontSession>;

function Shell({
  children,
  studioName,
  accent,
  registerHref = "/auth/register",
  loginHref = "/auth/login",
  session,
}: {
  children: React.ReactNode;
  studioName?: string;
  accent?: string;
  registerHref?: string;
  loginHref?: string;
  session?: StorefrontSession;
}) {
  const { t } = useTranslation("common");
  const fallbackSession = useStorefrontSession();
  const headerSession = session ?? fallbackSession;
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-primary-foreground font-bold"
              style={{ backgroundColor: accent || "hsl(var(--primary))" }}
            >
              {(studioName ?? productName()).charAt(0)}
            </span>
            <span className="font-semibold tracking-tight">
              {studioName ?? productName()}
            </span>
          </Link>
          <div className="flex items-center gap-2 min-h-9">
            {headerSession.isLoading ? null : headerSession.signedIn ? (
              <Button
                asChild
                size="sm"
                style={accent ? { backgroundColor: accent } : undefined}
              >
                <Link to={headerSession.workspaceHref}>
                  {t(headerSession.workspaceLabel)}
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link to={loginHref}>
                    {t("pages.studioStorefront.signIn")}
                  </Link>
                </Button>
                {offersSignUp() && (
                  <Button
                    asChild
                    size="sm"
                    style={accent ? { backgroundColor: accent } : undefined}
                  >
                    <Link to={registerHref}>
                      {t("pages.studioStorefront.signUp")}
                    </Link>
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
      <footer className="border-t border-border mt-16">
        <div className="max-w-5xl mx-auto px-6 py-6 text-xs text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2">
          {showPlatformCredit() && (
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {t("embed.poweredBy")}
            </span>
          )}
          {LEGAL_LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="hover:text-foreground">
              {t(`pages.studioStorefront.legal.${l.to.slice(1)}`, {
                defaultValue: l.label,
              })}
            </Link>
          ))}
        </div>
      </footer>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { t } = useTranslation("common");
  return (
    <section className="mb-10">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      {children}
    </section>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  const { t } = useTranslation("common");
  return (
    <div className="text-center py-24">
      <MapPin className="h-10 w-10 text-muted-foreground/40 mx-auto" />
      <h1 className="mt-4 text-xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">
        {body}
      </p>
      <Button asChild variant="outline" className="mt-6">
        <Link to="/">{t("notFound.returnHome")}</Link>
      </Button>
    </div>
  );
}
