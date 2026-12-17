import { expect, it } from "vitest";
import {
  report,
  totals,
  type Row,
} from "../src/modules/analytics/domain/unit-economics";
const sale: Row = {
  date: "2026-01-01",
  market: "Ozon",
  sku: "A",
  name: "Watch",
  category: "Tech",
  units: 1,
  revenue: "100",
  cost: "40",
  commission: "10",
  logistics: "8",
  ads: "2",
};
it("deducts all costs", () => {
  expect(totals([sale])).toMatchObject({ profit: 40, margin: 40, units: 1 });
});
it("keeps decimal precision", () => {
  expect(totals([{ ...sale, cost: "79.70", ads: "2.20" }]).profit).toBe(0.1);
});
it("preserves logistics costs on a full return", () => {
  expect(
    totals([{ ...sale, revenue: "0", units: 0, cost: "0", commission: "0" }]),
  ).toMatchObject({ profit: -10, margin: null });
});
it("compares periods across year boundaries and fills missing days", () => {
  const data = report(
    [sale, { ...sale, date: "2025-12-31", units: 5 }],
    sale.date,
    2,
  );
  expect(data.previous.units).toBe(5);
  expect(data.current.units).toBe(1);
  expect(data.days[1]).toMatchObject({
    date: "2026-01-02",
    revenue: 0,
    margin: null,
  });
});
it("nets marketplace results per SKU before counting losses", () => {
  const data = report(
    [
      sale,
      { ...sale, market: "Wildberries", cost: "90" },
      { ...sale, sku: "B", cost: "100" },
    ],
    sale.date,
    1,
  );
  expect(data.current.losses).toBe(1);
  expect(data.products[0].markets.Wildberries?.profit).toBe(-10);
  expect(data.products[0].profit).toBe(30);
});
it("weights margin by revenue", () => {
  expect(totals([sale, { ...sale, revenue: "200" }]).margin).toBe(60);
});
it("returns empty periods with missing margin", () => {
  const result = report([], sale.date, 7);
  expect(result.current.margin).toBeNull();
  expect(result.previousDays).toHaveLength(7);
  expect(result.products).toEqual([]);
});
it("includes adjustments in profit and compares the same SKU", () => {
  const result = report(
    [
      { ...sale, other: "-5" },
      { ...sale, date: "2025-12-31" },
    ],
    sale.date,
    1,
  );
  expect(result.products[0].profit).toBe(45);
  expect(result.products[0].previous.profit).toBe(40);
});
it("disables historical insights outside available coverage", () => {
  const data = report([sale], sale.date, 1);
  expect(data.coverage.previousPeriodComplete).toBe(false);
  expect(data.insights).toEqual([]);
});
it("includes previous-only SKUs and ranks by financial impact", () => {
  const data = report(
    [
      { ...sale, sku: "B", cost: "90" },
      { ...sale, date: "2025-12-31" },
    ],
    sale.date,
    1,
  );
  expect(data.insights.map((i) => [i.type, i.impact])).toEqual([
    ["stopped", 40],
    ["loss", 10],
  ]);
  expect(data.products.find((p) => p.sku === "A")).toMatchObject({
    stopped: true,
    revenue: 0,
  });
});
it("reports increased ads, falling margin and market gaps", () => {
  const data = report(
    [
      { ...sale, date: "2025-12-31" },
      { ...sale, ads: "12" },
      { ...sale, market: "Wildberries", ads: "20" },
    ],
    sale.date,
    1,
  );
  expect(data.insights.map((i) => i.type)).toEqual([
    "marginDrop",
    "adGrowth",
    "marketGap",
  ]);
});
