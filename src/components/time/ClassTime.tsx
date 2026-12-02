import { useMemo } from "react";
import { Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getIntlLocale } from "@/i18n";
import { describeClassTime, deviceTimeZone, NAMED_TIME_ZONES, type ClassDelivery, type ClassTimeLabels } from "@/lib/time/classTime";

/**
 * A class time as people read it: studio time first, the zone in plain words,
 * and the viewer's own time underneath only when it differs (PRD-022).
 */
export function ClassTime({
  startsAt,
  endsAt,
  studioTimeZone,
  delivery,
  compact = false,
  showIcon = true,
}: {
  startsAt: string;
  endsAt?: string | null;
  studioTimeZone: string;
  delivery?: ClassDelivery;
  /** One line ("Sat, Oct 10 · 6:00 AM Hawaii time"), viewer line below when it differs. */
  compact?: boolean;
  showIcon?: boolean;
}) {
  const { t, i18n } = useTranslation("common");
  const locale = getIntlLocale(i18n.resolvedLanguage || i18n.language);
  const labels = useMemo<ClassTimeLabels>(() => {
    const zones: Record<string, string> = {};
    for (const id of NAMED_TIME_ZONES) {
      const key = `classTime.zones.${id}`;
      const value = t(key);
      if (value && value !== key) zones[id] = value;
    }
    return {
      watchAnyTime: t("classTime.watchAnyTime"),
      viewerNote: t("classTime.viewerNote"),
      viewerNoteOtherDay: t("classTime.viewerNoteOtherDay"),
      zoneTime: t("classTime.zoneTime"),
      zones,
    };
  }, [t, i18n.language]);
  const described = useMemo(
    () =>
      describeClassTime({
        startsAt,
        endsAt,
        studioTimeZone,
        viewerTimeZone: deviceTimeZone(),
        delivery,
        locale,
        labels,
      }),
    [startsAt, endsAt, studioTimeZone, delivery, locale, labels],
  );

  if (compact) {
    // The viewer line is visible text, not a tooltip: touch devices can't hover.
    return (
      <span>
        {described.short}
        {described.viewerNote && <span className="block">{described.viewerNote}</span>}
      </span>
    );
  }

  return (
    <div className="flex items-start gap-2">
      {showIcon && <Clock className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" aria-hidden="true" />}
      <div>
        <p>
          {described.primary}
          {described.zoneLabel && <span className="text-muted-foreground"> · {described.zoneLabel}</span>}
        </p>
        {described.viewerNote && <p className="text-xs text-muted-foreground">{described.viewerNote}</p>}
      </div>
    </div>
  );
}
