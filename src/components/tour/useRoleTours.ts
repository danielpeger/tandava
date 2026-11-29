import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { TourConfig, TourStep } from "./GuidedTour";

const TOUR_ROLES = ["owner", "teacher", "front_desk", "student"] as const;

type TourConfigJson = {
  id: string;
  name: string;
  steps: TourStep[];
};

function isTourConfigJson(value: unknown): value is TourConfigJson {
  if (!value || typeof value !== "object") return false;
  const v = value as TourConfigJson;
  return (
    typeof v.id === "string" &&
    typeof v.name === "string" &&
    Array.isArray(v.steps) &&
    v.steps.every(
      (s) =>
        s &&
        typeof s === "object" &&
        typeof s.route === "string" &&
        typeof s.title === "string" &&
        typeof s.body === "string",
    )
  );
}

export function useRoleTours(): Record<string, TourConfig> {
  const { t, i18n } = useTranslation("common");

  return useMemo(() => {
    const out: Record<string, TourConfig> = {};
    for (const role of TOUR_ROLES) {
      const raw = t(`tour.configs.${role}`, { returnObjects: true });
      if (isTourConfigJson(raw)) {
        out[role] = raw;
      }
    }
    return out;
  }, [t, i18n.language]);
}