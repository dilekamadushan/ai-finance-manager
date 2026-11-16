/** One point on the x axis: its label plus a number per series. */
export type ChartRow = Record<string, number | string>;

/** A line or bar the caller names; series sharing a stackId stack on one bar. */
export type ChartSeries = { key: string; name: string; color?: string; kind?: "bar" | "line"; stackId?: string };

export type ChartValueFormatter = (value: unknown) => string;

export type ChartTickFormatter = (value: number) => string;

export type ChartMargin = { top: number; right: number; bottom: number; left: number };

/** `label` describes the chart for screen readers; the card around it shows the visible title. */
export type BarLineChartProps = {
  label: string;
  rows: ChartRow[];
  xKey: string;
  series: readonly ChartSeries[];
  height?: number;
  formatValue?: ChartValueFormatter;
  formatTick?: ChartTickFormatter;
};

export type AreaTrendChartProps = {
  label: string;
  rows: ChartRow[];
  xKey: string;
  series: ChartSeries;
  height?: number;
  formatValue?: ChartValueFormatter;
};

export type SparklineProps = { label: string; values: number[]; color?: string; width?: number; height?: number };
