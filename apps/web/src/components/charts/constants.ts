import type { ChartMargin } from "./types.ts";

/** Colours come from the theme, so every chart follows light and dark mode. */
export const CHART_COLORS = {
  main: "var(--chart-2)",
  muted: "var(--chart-4)",
  line: "var(--accent)",
  area: "var(--info-soft)",
  grid: "var(--border)",
  axis: "var(--text-muted)",
} as const;

/** Series without their own colour take these in order. */
export const SERIES_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

export const DEFAULT_CHART_HEIGHT = 260;

export const DEFAULT_SPARKLINE_SIZE = { width: 96, height: 28 } as const;

export const BAR_RADIUS: [number, number, number, number] = [4, 4, 0, 0];

export const LINE_WIDTH = 2.5;

export const AREA_LINE_WIDTH = 3;

const AXIS_FONT_SIZE = 12;

export const X_AXIS_PROPS = {
  tickLine: false,
  axisLine: false,
  tick: { fontSize: AXIS_FONT_SIZE, fill: CHART_COLORS.axis },
} as const;

export const Y_AXIS_PROPS = { ...X_AXIS_PROPS, width: 48 } as const;

export const TOOLTIP_STYLE = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 10,
  color: "var(--text)",
} as const;

export const LEGEND_STYLE = { fontSize: AXIS_FONT_SIZE } as const;

export const SPARKLINE_MARGIN: ChartMargin = { top: 2, right: 2, bottom: 2, left: 2 };
