/**
 * Shared chrome for the public marketing doors (For studios, landing pages,
 * Open source, Support, legal, and Discover).
 *
 * Three audiences, three doors, one nav:
 *   /discover      students who want a class
 *   /              studio owners who want the hosted product
 *   /open-source   developers and self-hosters
 *
 * Look: the studio front door style from the Tandava Studio store art, light
 * only (index.css `.mkt`). Discover passes `classic` and keeps the app theme
 * until it gets its own pass.
 */
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink } from "react-router-dom";
import { LEGAL_LINKS } from "@/content/legal";
import { STUDIO_SIGNUP_HREF } from "@/lib/audience";
import { productInitial, productName, showPlatformCredit } from "@/lib/brand";
import { ProductMark } from "@/components/brand/ProductMark";
import { SHOW_SISTER_APPS, SISTER_APPS } from "@/config/sisterApps";

const NAV_ROUTES = [
  { to: "/", key: "forStudios", end: true },
  { to: "/studio-app", key: "studioApp" },
  { to: "/discover", key: "findClass" },
  { to: "/open-source", key: "openSource" },
] as const;

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <ProductMark
        className={`h-8 w-8 ${dark ? "text-paper" : "text-ink"}`}
        fallback={
          <span
            aria-hidden
            className={`flex h-8 w-8 items-center justify-center rounded-lg font-brand text-lg font-extrabold leading-none ${
              dark ? "bg-lime text-ink" : "bg-ink text-lime"
            }`}
          >
            {productInitial()}
          </span>
        }
      />
      <span className="whitespace-nowrap font-brand text-xl font-extrabold tracking-tight">{productName()}</span>
    </span>
  );
}

export function MarketingShell({
  children,
  maxWidth = "max-w-6xl",
  classic = false,
}: {
  children: React.ReactNode;
  maxWidth?: string;
  classic?: boolean;
}) {
  const { t } = useTranslation("common");
  const nav = useMemo(
    () =>
      NAV_ROUTES.map((item) => ({
        ...item,
        label: t(`marketingShell.nav.${item.key}`),
      })),
    [t],
  );
  useEffect(() => {
    const root = document.documentElement;
    if (classic) {
      root.classList.remove("mkt-page");
      return;
    }
    root.classList.add("mkt-page");
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const previous = meta?.content;
    if (meta) meta.content = "#FFF8EE";
    return () => {
      root.classList.remove("mkt-page");
      if (meta && previous) meta.content = previous;
    };
  }, [classic]);

  return (
    <div className={`min-h-screen bg-background text-foreground ${classic ? "" : "mkt"}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:shadow-md"
      >
        {t("marketingShell.skipToMain")}
      </a>
      <header className={classic ? "border-b border-border" : "border-b border-ink/10"}>
        <div className={`${maxWidth} mx-auto flex items-center justify-between gap-4 px-6 py-4`}>
          <Link to="/" className="shrink-0">
            <Logo />
            <span className="sr-only"> {t("marketingShell.homeSrOnly")}</span>
          </Link>
          <nav className="flex items-center gap-1" aria-label={t("marketingShell.primaryNavAria")}>
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={"end" in n ? n.end : undefined}
                className={({ isActive }) =>
                  `hidden md:inline-flex h-9 items-center rounded-full px-3 text-sm font-semibold transition-colors hover:bg-foreground/5 ${
                    isActive ? "bg-ink/[0.06] text-foreground" : "text-muted-foreground"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
            <Link
              to="/auth/login"
              className="inline-flex h-9 items-center rounded-full px-3 text-sm font-semibold text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
            >
              {t("marketingShell.signIn")}
            </Link>
            {!classic && (
              <Link
                to={STUDIO_SIGNUP_HREF}
                className="ms-1 inline-flex h-9 items-center rounded-full bg-ink px-4 text-sm font-bold text-paper hover:bg-plum"
              >
                {t("marketingShell.setUp")}
                <span className="hidden sm:inline">&nbsp;{t("marketingShell.setUpYourStudio")}</span>
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main id="main-content">{children}</main>
      <footer className="mt-20 bg-ink text-paper">
        <div className={`${maxWidth} mx-auto px-6 py-10`}>
          <Logo dark />
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-paper/70">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="hover:text-paper">{n.label}</Link>
            ))}
            <Link to="/blog" className="hover:text-paper">{t("marketingShell.blog")}</Link>
            {LEGAL_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className="hover:text-paper">{l.label}</Link>
            ))}
          </div>
          {SHOW_SISTER_APPS && (
            <div className="mt-8 border-t border-paper/15 pt-6 text-sm text-paper/70" data-placement="more_from_purafield">
              <p className="font-semibold text-paper">{t("marketingShell.moreFromPurafield")}</p>
              <ul className="mt-2 space-y-1">
                {SISTER_APPS.map((app) => (
                  <li key={app.name}>
                    <a href={app.href} target="_blank" rel="noopener" className="text-paper underline underline-offset-4 hover:text-lime">
                      {app.name}
                    </a>{" "}
                    {t(app.blurbKey)}.
                  </li>
                ))}
              </ul>
            </div>
          )}
          {showPlatformCredit() && (
            <p className="mt-6 font-brand-mono text-xs uppercase tracking-[0.2em] text-paper/60">
              {t("marketingShell.footerLocation")}
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
