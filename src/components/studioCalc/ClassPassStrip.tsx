/**
 * Revenue per visit with and without the aggregator, as two compact bars.
 *
 * Shown only when the aggregator toggle is on. The comparison holds total
 * visits constant and asks what the same traffic would be worth through your
 * own channels, which is the honest version of the question.
 */
import { useTranslation } from "react-i18next";
import type { StudioInputs } from "@/lib/studioEcon";
import { CLASSPASS_DILUTION_THRESHOLD } from "@/lib/studioEcon";
import { money, pct } from "@/lib/studioNarrative";
import { CHART } from "./theme";
import { usePrefersReducedMotion } from "./useAnimatedNumber";

interface Props {
  inputs: StudioInputs;
  dilution: { withAggregator: number; withoutAggregator: number; delta: number };
}

export function ClassPassStrip({ inputs, dilution }: Props) {
  const { t } = useTranslation("common");
  const reduced = usePrefersReducedMotion();
  if (!inputs.classPass.enabled) return null;

  const max = Math.max(dilution.withAggregator, dilution.withoutAggregator) || 1;
  const material = inputs.classPass.shareOfVisits > CLASSPASS_DILUTION_THRESHOLD;

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h3 className="text-sm font-medium text-foreground">{t("tools.studioCalc.classPass.title")}</h3>
      <p className="mt-0.5 text-[11px] text-muted-foreground">
        {t("tools.studioCalc.classPass.subtitle", {
          share: pct(inputs.classPass.shareOfVisits, 0),
        })}
      </p>

      <p className="sr-only">
        {t("tools.studioCalc.classPass.srOnly", {
          without: money(dilution.withoutAggregator, 2),
          with: money(dilution.withAggregator, 2),
          delta: money(dilution.delta, 2),
        })}
      </p>

      <div className="mt-3 space-y-2.5">
        <Row
          label={t("tools.studioCalc.classPass.ownChannels")}
          value={dilution.withoutAggregator}
          max={max}
          color={CHART.positive}
          reduced={reduced}
        />
        <Row
          label={t("tools.studioCalc.classPass.blended")}
          value={dilution.withAggregator}
          max={max}
          color={material ? CHART.negative : CHART.amber}
          reduced={reduced}
        />
      </div>

      <p className="mt-3 text-xs tabular-nums text-foreground">
        {t("tools.studioCalc.classPass.perVisit", { delta: money(dilution.delta, 2) })}
        <span className="ms-1.5 text-muted-foreground">
          ({pct(dilution.delta / (dilution.withoutAggregator || 1), 1)})
        </span>
      </p>
      <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
        {material
          ? t("tools.studioCalc.classPass.materialNote")
          : t("tools.studioCalc.classPass.lowShareNote")}
      </p>
    </section>
  );
}

function Row({
  label,
  value,
  max,
  color,
  reduced,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  reduced: boolean;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-[11px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="tabular-nums text-foreground">{money(value, 2)}</span>
      </div>
      <div className="mt-1 h-2 w-full rounded-full bg-muted">
        <div
          className={`h-full rounded-full ${reduced ? "" : "transition-[width] duration-300 ease-out"}`}
          style={{ width: `${Math.max(2, (value / max) * 100)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
