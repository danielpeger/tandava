import { useState } from "react";
import { ManageLayout } from "@/components/layout/ManageLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { isStripeConfigured } from "@/lib/stripe";
import { ExternalLink, Heart, Star, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

export default function ManageSettings() {

  const { t } = useTranslation("manage");
  const { toast } = useToast();
  const [tipsEnabled, setTipsEnabled] = useState(false);
  const [reviewsEnabled, setReviewsEnabled] = useState(true);
  const [reviewsMinStars, setReviewsMinStars] = useState(3);

  return (
    <ManageLayout>
      <SEOHead title={t("studioSettings")} noindex />

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("nav.settings")}</h1>
          <p className="text-muted-foreground">{t("pages.manageSettings.manageYourStudioDetailsPoliciesAndIntegrations")}</p>
        </div>

        {/* Studio Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("pages.manageSettings.studioInformation")}</CardTitle>
            <CardDescription>{t("pages.manageSettings.nameLocationContactInfoAndHours")}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{t("shared.connectSupabase")}</p>
          </CardContent>
        </Card>

        {/* Feature Toggles */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("pages.featureSettings.featureSettings")}</CardTitle>
            <CardDescription>{t("pages.manageSettings.enableOrDisableOptionalFeaturesForYourStudio")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Tips Toggle */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30 border border-border">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-accent-coral/10 flex items-center justify-center shrink-0">
                  <Heart className="h-4 w-4 text-accent-coral" />
                </div>
                <div>
                  <p className="text-sm font-medium">{t("pages.manageSettings.teacherTips")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t("pages.manageSettings.allowStudentsToLeaveTipsForTeachersTips")}</p>
                  {tipsEnabled && (
                    <Badge className="mt-1.5 text-[10px] bg-accent-sage/20 text-accent-sage border-0">
                      Active. Teachers can see tips.
                    </Badge>
                  )}
                </div>
              </div>
              <Switch
                checked={tipsEnabled}
                onCheckedChange={(checked) => {
                  setTipsEnabled(checked);
                  toast({
                    title: checked ? "Tips enabled" : "Tips disabled",
                    description: checked
                      ? "Students can now tip teachers after class."
                      : "Tips have been disabled studio-wide.",
                  });
                }}
              />
            </div>

            {/* Reviews Toggle */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30 border border-border">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-accent-gold/10 flex items-center justify-center shrink-0">
                  <Star className="h-4 w-4 text-accent-gold" />
                </div>
                <div>
                  <p className="text-sm font-medium">{t("pages.manageSettings.studentReviews")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t("pages.manageSettings.allowStudentsToLeaveReviewsForClassesAnd")}</p>
                  {reviewsEnabled && (
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Reviews below {reviewsMinStars} stars are hidden from public profiles.
                    </p>
                  )}
                </div>
              </div>
              <Switch
                checked={reviewsEnabled}
                onCheckedChange={(checked) => {
                  setReviewsEnabled(checked);
                  toast({
                    title: checked ? "Reviews enabled" : "Reviews disabled",
                    description: checked
                      ? "Students can now leave reviews after attending classes."
                      : "Reviews have been hidden studio-wide.",
                  });
                }}
              />
            </div>

            {/* Review Moderation */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30 border border-border">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">{t("pages.manageSettings.reviewSecurity")}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Only verified attendees can post reviews. Rate limiting prevents abuse. Reviews below 3 stars are hidden from public profiles until the teacher's average reaches 3+.
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="shrink-0 text-[10px]">Always On</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Stripe Connect */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("pages.manageSettings.paymentSetup")}</CardTitle>
            <CardDescription>{t("pages.manageSettings.connectYourStripeAccountToAcceptPaymentsFor")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isStripeConfigured() ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Link your existing Stripe account to receive payouts directly. Stripe handles all
                  payment processing, and funds are deposited to your bank account on your Stripe payout schedule.
                </p>
                <Button variant="outline">
                  <ExternalLink className="h-4 w-4 me-2" />
                  Connect Stripe Account
                </Button>
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>{t("pages.manageSettings.stripeSStandardProcessingFeeAppliesTypically2")}</p>
                  <p>{t("pages.manageSettings.youCanManagePayoutsRefundsAndDisputesDirectly")}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("pages.manageSettings.stripeIsNotConfiguredForThisInstanceContact")}</p>
            )}
          </CardContent>
        </Card>

        {/* Cancellation Policy */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("pages.manageSettings.cancellationPolicy")}</CardTitle>
            <CardDescription>{t("pages.manageSettings.displayedToMembersWhenTheyBookClasses")}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{t("pages.manageSettings.connectSupabaseToConfigureYourCancellationPolicy")}</p>
          </CardContent>
        </Card>

        {/* Support */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("pages.manageSettings.needHelp")}</CardTitle>
            <CardDescription>{t("pages.manageSettings.getSupportFromThePlatformTeam")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline">{t("pages.manageSettings.contactPlatformSupport")}</Button>
          </CardContent>
        </Card>
      </div>
    </ManageLayout>
  );
}
