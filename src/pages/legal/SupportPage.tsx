/**
 * /support (Tandava Studio App Store Support URL). Content in src/content/support.
 * Published only where the hosted policies are, like /terms and /privacy.
 */
import { Link } from "react-router-dom";
import { MarketingShell } from "@/components/layout/MarketingShell";
import { SEOHead } from "@/components/seo/SEOHead";
import { LEGAL_CONTACT, LEGAL_OPERATOR, LEGAL_PUBLISHED } from "@/content/legal";
import { SUPPORT_ITEMS, SUPPORT_SUMMARY } from "@/content/support";
import { useTranslation } from "react-i18next";

export default function SupportPage() {

  const { t } = useTranslation("common");
  if (!LEGAL_PUBLISHED) {
    return (
      <MarketingShell maxWidth="max-w-3xl">
        <SEOHead title={t("pages.legal.supportPage.support")} description={SUPPORT_SUMMARY} noindex />
        <article className="max-w-3xl mx-auto px-6 py-12 space-y-3">
          <h1 className="font-brand text-4xl font-extrabold tracking-tight">{t("pages.legal.supportPage.support")}</h1>
          <p className="text-muted-foreground">{t("pages.legal.supportPage.contactTheStudioThatRunsThisSite")}</p>
        </article>
      </MarketingShell>
    );
  }
  return (
    <MarketingShell maxWidth="max-w-3xl">
      <SEOHead title={t("pages.legal.supportPage.support")} description={SUPPORT_SUMMARY} />
      <article className="max-w-3xl mx-auto px-6 py-12 sm:py-16">
        <header className="space-y-3 border-b-2 border-ink pb-8">
          <h1 className="font-brand text-[2.6rem] font-extrabold leading-none tracking-[-0.04em] sm:text-5xl">{t("pages.legal.supportPage.support")}</h1>
          <p className="text-muted-foreground">{SUPPORT_SUMMARY}</p>
          <p className="text-[15px]">{t("contact.email")}<a className="underline underline-offset-4 hover:text-plum" href={`mailto:${LEGAL_CONTACT}`}>{LEGAL_CONTACT}</a> and
            a person at {LEGAL_OPERATOR} will reply.
          </p>
        </header>
        {SUPPORT_ITEMS.map((item) => (
          <section key={item.q} className="space-y-2 border-b border-ink/15 py-6 text-[15px] leading-relaxed">
            <h2 className="font-brand text-lg font-bold tracking-tight">{item.q}</h2>
            <p>{item.a}</p>
          </section>
        ))}
        <nav aria-label={t("pages.legal.legalPage.policies")} className="flex gap-4 pt-6 text-sm font-semibold">
          <Link to="/privacy" className="underline underline-offset-4 hover:text-plum">{t("pages.account.privacy")}</Link>
          <Link to="/terms" className="underline underline-offset-4 hover:text-plum">{t("checkoutLegal.terms")}</Link>
        </nav>
      </article>
    </MarketingShell>
  );
}
