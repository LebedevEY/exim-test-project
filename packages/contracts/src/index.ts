export type Market = "Ozon" | "Wildberries";
export interface Metrics {
  revenue: number;
  profit: number;
  margin: number | null;
  units: number;
  cost: number;
  commission: number;
  logistics: number;
  ads: number;
  other: number;
}
export interface Product extends Metrics {
  imageUrl?: string;
  stopped: boolean;
  sku: string;
  previous: Metrics;
  name: string;
  category: string;
  markets: Partial<Record<Market, Metrics>>;
}
export interface Summary extends Metrics {
  losses: number;
}
export interface Report {
  coverage: Coverage;
  insights: Insight[];
  unallocated: number;
  markets: Partial<Record<Market, Metrics>>;
  previousDays: (Summary & { date: string })[];
  current: Summary;
  previous: Summary;
  days: (Summary & { date: string })[];
  products: Product[];
}
export interface Coverage {
  availableFrom: string | null;
  availableTo: string | null;
  currentPeriodComplete: boolean;
  previousPeriodComplete: boolean;
}
export type InsightType =
  "loss" | "stopped" | "marginDrop" | "adGrowth" | "marketGap" | "lowMargin";
export interface Insight {
  type: InsightType;
  severity: "critical" | "warning" | "info";
  sku: string;
  currentValue: number | null;
  previousValue: number | null;
  impact: number;
}
