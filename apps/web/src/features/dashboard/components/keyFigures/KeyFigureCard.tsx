import { Sparkline } from "@/components/charts/Sparkline.tsx";
import { formatWholeMoney } from "@/lib/money/formatWholeMoney.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { CHANGE_TONE_CLASSES, FIGURE_SKELETON_ROWS } from "../../constants.ts";
import type { KeyFigureCardProps } from "../../types.ts";
import { convertToChartValue } from "../../utils/convertToChartValue.ts";
import { describeChange } from "../../utils/describeChange.ts";
import { CardStatus } from "../common/CardStatus.tsx";

export const KeyFigureCard = ({ config, figure, comparedWith, months, isPending, isError }: KeyFigureCardProps) => {
  const change = figure ? describeChange({ figure, higherIsBetter: config.higherIsBetter }) : null;

  return (
    <section
      aria-label={config.label}
      className="flex min-w-0 flex-col gap-1.5 rounded-xl border border-border bg-surface p-4"
    >
      <h2 className="text-sm text-text-muted">{config.label}</h2>
      <CardStatus
        label={config.label.toLowerCase()}
        isPending={isPending}
        isError={isError}
        skeletonRows={FIGURE_SKELETON_ROWS}
      >
        {figure && change ? (
          <>
            <p className="font-display text-2xl font-bold tabular-nums">{formatWholeMoney(figure.amount)}</p>
            <div className="flex items-end justify-between gap-2">
              <span className={mergeClassNames("text-xs font-semibold", CHANGE_TONE_CLASSES[change.tone])}>
                {change.text} vs {comparedWith}
              </span>
              {months ? (
                <Sparkline
                  label={`${config.label} over the last ${months.length} months`}
                  values={months.map((month) => convertToChartValue(month[config.trendKey]))}
                />
              ) : null}
            </div>
          </>
        ) : null}
      </CardStatus>
    </section>
  );
};
