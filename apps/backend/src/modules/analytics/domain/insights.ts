import type { Insight, InsightType, Product } from "@expim/contracts";
import Decimal from "decimal.js";

// Impacts are independent estimates in RUB. Never add them together.
export function insights(products: Product[], compare: boolean): Insight[] {
  const active = products.filter((p) => !p.stopped);
  const average =
    active.reduce((sum, p) => sum + p.revenue, 0) / Math.max(active.length, 1);
  const result: Insight[] = [];
  for (const p of products) {
    const prev = p.previous;
    function add(
      type: InsightType,
      currentValue: number | null,
      previousValue: number | null,
      impact: number,
    ) {
      result.push({
        sku: p.sku,
        type,
        currentValue,
        previousValue,
        impact: +new Decimal(impact).toFixed(2),
        severity:
          type === "stopped" || type === "loss"
            ? "critical"
            : type === "marketGap"
              ? "info"
              : "warning",
      });
    }
    if (p.stopped && compare)
      add("stopped", 0, prev.revenue, Math.max(0, prev.profit));
    if (p.profit < 0) add("loss", p.margin, null, -p.profit);
    if (compare && prev.margin !== null && p.margin !== null) {
      const drop = prev.margin - p.margin;
      if (drop >= 2)
        add("marginDrop", p.margin, prev.margin, (p.revenue * drop) / 100);
      const now = (100 * p.ads) / p.revenue,
        before = (100 * prev.ads) / prev.revenue;
      if (now - before >= 2)
        add("adGrowth", now, before, (p.revenue * (now - before)) / 100);
    }
    const { Ozon: a, Wildberries: b } = p.markets;
    if (a?.margin != null && b?.margin != null) {
      const gap = Math.abs(a.margin - b.margin);
      if (gap >= 2)
        add(
          "marketGap",
          a.margin,
          b.margin,
          ((a.margin < b.margin ? a.revenue : b.revenue) * gap) / 100,
        );
    }
    if (
      p.margin !== null &&
      p.margin >= 0 &&
      p.margin < 10 &&
      p.revenue > average
    )
      add("lowMargin", p.margin, 10, (p.revenue * (10 - p.margin)) / 100);
  }
  return result.sort(
    (a, b) => b.impact - a.impact || a.sku.localeCompare(b.sku),
  );
}
