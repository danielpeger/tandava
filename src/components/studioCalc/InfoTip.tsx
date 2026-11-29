/**
 * InfoTip — the one way this page explains a term.
 *
 * Every figure on the dashboard that is jargon, derived, or otherwise not
 * self-evident gets one of these. The rule is simple: if a number needs a
 * sentence before an operator can act on it, it gets an InfoTip. Decoration
 * does not.
 */
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function InfoTip({ label, children }: { label: string; children: React.ReactNode }) {
  const { t } = useTranslation("common");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={t("tools.studioCalc.infoTipAria", { label })}
          className="inline-flex shrink-0 rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Info className="h-3.5 w-3.5" aria-hidden />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-xs leading-relaxed">{children}</TooltipContent>
    </Tooltip>
  );
}

const GLOSSARY_KEYS = [
  "ebitda",
  "breakEvenMembers",
  "marginOfSafety",
  "rentPct",
  "rentPerSf",
  "utilities",
  "heated",
  "utilization",
  "contributionPerVisit",
  "revenuePerVisit",
  "breakEvenHeads",
  "seasonalReserve",
  "visitFreq",
  "memberCount",
  "aggregator",
] as const;

export type StudioCalcGlossaryKey = (typeof GLOSSARY_KEYS)[number];

/** Localized glossary strings for studio calculator tooltips. */
export function useStudioCalcGlossary(): Record<StudioCalcGlossaryKey, string> {
  const { t, i18n } = useTranslation("common");
  return useMemo(() => {
    const glossary: Record<StudioCalcGlossaryKey, string> = {} as Record<StudioCalcGlossaryKey, string>;
    for (const key of GLOSSARY_KEYS) {
      glossary[key] = t(`tools.studioCalc.glossary.${key}`);
    }
    return glossary;
  }, [t, i18n.language]);
}
