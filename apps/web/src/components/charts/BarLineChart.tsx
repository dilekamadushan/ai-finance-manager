import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCompactMoney } from "@/lib/money/formatCompactMoney.ts";
import {
  BAR_RADIUS,
  CHART_COLORS,
  DEFAULT_CHART_HEIGHT,
  LEGEND_STYLE,
  LINE_WIDTH,
  SERIES_COLORS,
  TOOLTIP_STYLE,
  X_AXIS_PROPS,
  Y_AXIS_PROPS,
} from "./constants.ts";
import { formatLegendText } from "./formatLegendText.tsx";
import { formatMoneyValue } from "./formatMoneyValue.ts";
import type { BarLineChartProps } from "./types.ts";

/** Bars (side by side, or stacked by stackId) and lines over one x axis; the caller names every series. */
export const BarLineChart = ({
  label,
  rows,
  xKey,
  series,
  height = DEFAULT_CHART_HEIGHT,
  formatValue = formatMoneyValue,
  formatTick = formatCompactMoney,
}: BarLineChartProps) => (
  <div role="img" aria-label={label}>
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={rows}>
        <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
        <XAxis dataKey={xKey} {...X_AXIS_PROPS} />
        <YAxis {...Y_AXIS_PROPS} tickFormatter={formatTick} />
        <Tooltip formatter={formatValue} contentStyle={TOOLTIP_STYLE} />
        <Legend wrapperStyle={LEGEND_STYLE} itemSorter={null} formatter={formatLegendText} />
        {series.map((item, index) => {
          const color = item.color ?? SERIES_COLORS[index % SERIES_COLORS.length];

          if (item.kind === "line") {
            return (
              <Line
                key={item.key}
                dataKey={item.key}
                name={item.name}
                type="monotone"
                stroke={color}
                strokeWidth={LINE_WIDTH}
              />
            );
          }

          return (
            <Bar
              key={item.key}
              dataKey={item.key}
              name={item.name}
              fill={color}
              stackId={item.stackId}
              radius={item.stackId ? undefined : BAR_RADIUS}
            />
          );
        })}
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);
