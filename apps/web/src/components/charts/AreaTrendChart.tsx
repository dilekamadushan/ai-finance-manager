import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AREA_LINE_WIDTH, CHART_COLORS, DEFAULT_CHART_HEIGHT, TOOLTIP_STYLE, X_AXIS_PROPS } from "./constants.ts";
import { formatMoneyValue } from "./formatMoneyValue.ts";
import type { AreaTrendChartProps } from "./types.ts";

/** One series as a filled line; the y axis is hidden and fits the data, so the shape of the trend shows. */
export const AreaTrendChart = ({
  label,
  rows,
  xKey,
  series,
  height = DEFAULT_CHART_HEIGHT,
  formatValue = formatMoneyValue,
}: AreaTrendChartProps) => (
  <div role="img" aria-label={label}>
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={rows}>
        <XAxis dataKey={xKey} {...X_AXIS_PROPS} />
        <YAxis hide domain={["dataMin", "dataMax"]} />
        <Tooltip formatter={formatValue} contentStyle={TOOLTIP_STYLE} />
        <Area
          dataKey={series.key}
          name={series.name}
          type="monotone"
          stroke={series.color ?? CHART_COLORS.main}
          strokeWidth={AREA_LINE_WIDTH}
          fill={CHART_COLORS.area}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);
