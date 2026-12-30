/**
 * Open source: /open-source
 *
 * Audience: developers and technical studio owners who want to read the code,
 * self-host, or contribute. Studio owners who just want it running go to
 * /for-studios; students go to /discover. Keep the hosted pitch out of here
 * beyond a single pointer.
 */
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SEOHead } from "@/components/seo/SEOHead";
import { MarketingShell } from "@/components/layout/MarketingShell";
import { Band, CtaAnchor, Eyebrow } from "@/components/marketing/brand";
import { useTranslation } from "react-i18next";
import { RuledList, Section, TickList } from "@/components/marketing/primitives";

const REPO = "https://github.com/TaylorONeal/tandava";

const QUICKSTART = `git clone ${REPO}.git
cd tandava
npm install
echo "VITE_DEMO_MODE=true" > .env.local
npm run dev`;

export default function OpenSource() {
  const { t } = useTranslation("common");
  const stack = [
    { title: t("pages.openSource.stack"), body: t("pages.openSource.stackBody") },
    { title: t("pages.openSource.tenancy"), body: t("pages.openSource.tenancyBody") },
    { title: t("pages.openSource.sameCodeAsHosted"), body: t("pages.openSource.sameCodeBody") },
  ];
  const selfHostNeeds = [
    t("pages.openSource.needSupabase"),
    t("pages.openSource.needHost"),
    t("pages.openSource.needStripe"),
    t("pages.openSource.needEmail"),
  ];

  return (
    <MarketingShell maxWidth="max-w-6xl">
      <SEOHead
        title={t("pages.openSource.openSourceYogaStudioSoftwareYouCanSelf")}
        description={t("pages.openSource.seoDescription")}
        canonical="/open-source"
      />

      <section className="mkt-grid">
        <div className="max-w-6xl mx-auto px-6 pt-12 pb-20 sm:pt-20">
        <Eyebrow>{t("pages.openSource.eyebrow")}</Eyebrow>
        <h1 className="mt-5 max-w-3xl font-brand text-[2.4rem] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[3.4rem]">
          {t("pages.openSource.headline")} <Band tone="teal">{t("pages.openSource.headlineBand")}</Band>
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-ink/75 max-w-2xl">
          {t("pages.openSource.intro")}
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <CtaAnchor href={REPO}>{t("pages.openSource.viewOnGithub")} <ArrowRight className="h-4 w-4" aria-hidden /></CtaAnchor>
          <CtaAnchor href={`${REPO}/blob/main/DEPLOYMENT.md`} variant="secondary">{t("pages.openSource.selfHostingGuide")}</CtaAnchor>
        </div>
        <p className="mt-6 text-sm text-ink/60">
          {t("pages.openSource.notADeveloper")} <Link to="/" className="font-semibold underline underline-offset-4">{t("pages.openSource.hostedCta")}</Link> {t("pages.openSource.instead")}
        </p>
        </div>
      </section>

      <Section id="built" eyebrow={t("pages.openSource.architecture")} title={t("pages.openSource.howItIsBuilt")} className="pt-4">
        <RuledList items={stack} />
      </Section>

      <Section id="local" eyebrow={t("pages.openSource.tryIt")} title={t("pages.openSource.runItLocally")} lead={t("pages.openSource.demoLead")} className="mt-16">
        <pre className="overflow-x-auto rounded-2xl bg-ink p-5 font-brand-mono text-sm leading-relaxed text-lime"><code>{QUICKSTART}</code></pre>
        <p className="mt-3 text-sm text-ink/70">
          {t("pages.openSource.orTryDemo")} <Link to="/demo" className="font-semibold underline underline-offset-4">{t("pages.openSource.tryDemo")}</Link>{t("pages.openSource.tryDemoEnd")}
        </p>
      </Section>

      <Section
        id="selfhost"
        eyebrow={t("pages.openSource.selfHosting")}
        title={t("pages.openSource.whatYouNeed")}
        lead={t("pages.openSource.selfHostLead")}
        className="mt-16"
      >
        <TickList items={selfHostNeeds} />
      </Section>

      <Section id="hosted" eyebrow={t("pages.openSource.hostedEyebrow")} title={t("pages.openSource.hostedTitle")} className="mt-16">
        <p className="max-w-[62ch] leading-relaxed text-ink/75">
          {t("pages.openSource.hostedBody")}
        </p>
      </Section>

      <Section id="license" eyebrow="AGPL-3.0" title={t("pages.openSource.licenseAndContributing")} className="mt-16">
        <p className="max-w-[62ch] leading-relaxed text-ink/75">
          {t("pages.openSource.licenseBody")}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <CtaAnchor href={`${REPO}/blob/main/CONTRIBUTING.md`} variant="secondary">{t("pages.openSource.contributingGuide")}</CtaAnchor>
          <CtaAnchor href={`${REPO}/blob/main/docs/INDEX.md`} variant="secondary">{t("pages.openSource.documentation")}</CtaAnchor>
          <CtaAnchor href={`${REPO}/blob/main/docs/HOSTED_AND_OPEN_SOURCE.md`} variant="secondary">{t("pages.openSource.hostedVsOpenSource")}</CtaAnchor>
        </div>
      </Section>
    </MarketingShell>
  );
}
