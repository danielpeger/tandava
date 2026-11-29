import { Card, CardContent } from "@/components/ui/card";
import { HelpTip } from "@/components/help/HelpTip";
import { useTranslation } from "react-i18next";
import { Compass } from "lucide-react";
import { isBackendConfigured } from "@/lib/backend";
import { useMemberAttribution, useMyAdminStudio } from "@/hooks/useAttribution";
import { channelLabel } from "@/lib/analytics/sources";
import { formatPrice } from "@/lib/reference-data";
import type { MemberAttribution, TouchSnapshot } from "@/types/attribution";

const SAMPLE: MemberAttribution = {
  source: "express",
  acquired_at: "2026-08-14T15:02:00Z",
  first_touch: { channel: "organic_social", utm_source: "instagram", utm_campaign: "bio_link", surface: "booking" },
  conversions: [
    { type: "guest_booking", value_cents: 2200, currency: "USD", occurred_at: "2026-08-14T15:02:00Z", first_touch: null, converting_touch: null, days_to_convert: 0 },
    { type: "pack_purchase", value_cents: 12000, currency: "USD", occurred_at: "2026-08-20T18:40:00Z", first_touch: null, converting_touch: { channel: "email" }, days_to_convert: 6 },
  ],
};

const TYPE_LABEL_KEYS: Record<string, string> = {
  guest_booking: "guestBooking",
  member_booking: "memberBooking",
  membership_start: "membershipStart",
  pack_purchase: "packPurchase",
  event_registration: "eventRegistration",
  account_claimed: "accountClaimed",
};

function describeTouch(touch: TouchSnapshot | null | undefined, beforeTracking: string): string {
  if (!touch?.channel) return beforeTracking;
  const detail = [touch.utm_source ?? touch.referrer_domain, touch.utm_campaign]
    .filter(Boolean)
    .join(" · ");
  return detail ? `${channelLabel(touch.channel)} (${detail})` : channelLabel(touch.channel);
}

/** "How they found you" on the member page (PRD-024 phase 1). Staff only. */
export function MemberSourceStrip({ profileId }: { profileId: string | undefined }) {
  const { t } = useTranslation("common");
  const live = isBackendConfigured();
  // The studio this person runs, not the first one they teach at.
  const { data: studio } = useMyAdminStudio();
  const { data, isLoading } = useMemberAttribution(studio?.studio_id, live ? profileId : undefined);
  const a = live ? data : SAMPLE;
  if (live && (isLoading || !a)) return null;
  if (!a) return null;

  const money = a.conversions.reduce((sum, c) => sum + (c.value_cents ?? 0), 0);
  const currency = a.conversions.find((c) => c.currency)?.currency ?? "USD";
  const first = a.conversions[0];

  return (
    <Card>
      <CardContent className="pt-4 pb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <Compass className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              {t("attribution.title")} <HelpTip id="attribution" />
            </p>
            <p className="font-medium break-words">
              {describeTouch(a.first_touch, t("attribution.beforeTracking"))}
            </p>
            {first && (
              <p className="text-sm text-muted-foreground">
                {TYPE_LABEL_KEYS[first.type]
                  ? t(`attribution.${TYPE_LABEL_KEYS[first.type]}`)
                  : first.type}
                {first.days_to_convert !== null && first.days_to_convert > 0
                  ? ` ${first.days_to_convert} days after the first visit`
                  : first.days_to_convert === 0
                    ? " on the first visit"
                    : ""}
              </p>
            )}
          </div>
        </div>
        {a.conversions.length > 0 && (
          <div className="text-sm sm:text-right shrink-0">
            <p className="font-medium">{formatPrice(money, currency)}</p>
            <p className="text-muted-foreground">
              across {a.conversions.length} tracked {a.conversions.length === 1 ? "purchase or booking" : "purchases and bookings"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
