/**
 * Public studio chrome: the storefront header and footer.
 * Booking pages use the same shell so a visitor can sign in or go back
 * without a different layout.
 */

import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Calendar } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { hasPermission } from "@/types/roles";
import { workspacePath } from "@/lib/homeMode";
import { isSingleStudioDeployment } from "@/lib/singleStudio";
import { productName, showPlatformCredit } from "@/lib/brand";
import { offersSignUp } from "@/lib/native/platform";
import { LEGAL_LINKS } from "@/content/legal";
import { Button } from "@/components/ui/button";
import { ProductMark } from "@/components/brand/ProductMark";

/** Signed-in visitors get their workspace link instead of auth CTAs. */
export function useStorefrontSession() {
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

export type StorefrontSession = ReturnType<typeof useStorefrontSession>;

export function StudioPublicShell({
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
            <ProductMark
              studioName={studioName}
              className="h-10 w-10"
              fallback={
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-primary-foreground font-bold"
                  style={{ backgroundColor: accent || "hsl(var(--primary))" }}
                >
                  {(studioName ?? productName()).charAt(0)}
                </span>
              }
            />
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
