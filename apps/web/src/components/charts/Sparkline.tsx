import { Line, LineChart, YAxis } from "recharts";
import { CHART_COLORS, DEFAULT_SPARKLINE_SIZE, LINE_WIDTH, SPARKLINE_MARGIN } from "./constants.ts";
import type { SparklineProps } from "./types.ts";

/** A tiny line with no axes, for the trend next to a figure. */
export const Sparkline = ({
  label,
  values,
  color = CHART_COLORS.main,
  width = DEFAULT_SPARKLINE_SIZE.width,
  height = DEFAULT_SPARKLINE_SIZE.height,
}: SparklineProps) => (
  <div role="img" aria-label={label} className="shrink-0">
    <LineChart width={width} height={height} margin={SPARKLINE_MARGIN} data={values.map((value) => ({ value }))}>
      <YAxis hide domain={["dataMin", "dataMax"]} />
      <Line
        type="monotone"
        dataKey="value"
        stroke={color}
        strokeWidth={LINE_WIDTH}
        dot={false}
        isAnimationActive={false}
      />
    </LineChart>
  </div>
);
