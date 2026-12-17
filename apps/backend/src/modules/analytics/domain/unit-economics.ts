import { insights } from "./insights";
import Decimal from "decimal.js";
import type { Market, Metrics, Report } from "@expim/contracts";

export interface Row {
  date: string;
  market: Market;
  sku: string;
  name: string;
  category: string;
  imageUrl?: string;
  units: number;
  sold?: number;
  revenue: string;
  cost: string;
  commission: string;
  logistics: string;
  ads: string;
  other?: string;
}

function group<T>(rows: T[], key: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const id = key(row);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id)!.push(row);
  }
  return groups;
}

export function totals(rows: Row[]): Metrics {
  const sum = (
    key: "revenue" | "cost" | "commission" | "logistics" | "ads" | "other",
  ) => rows.reduce((value, row) => value.plus(row[key] ?? 0), new Decimal(0));
  const revenue = sum("revenue"),
    cost = sum("cost"),
    commission = sum("commission"),
    logistics = sum("logistics"),
    ads = sum("ads"),
    other = sum("other");
  const profit = revenue
    .minus(cost)
    .minus(commission)
    .minus(logistics)
    .minus(ads)
    .minus(other);
  return {
    revenue: +revenue,
    cost: +cost,
    commission: +commission,
    logistics: +logistics,
    ads: +ads,
    other: +other,
    profit: +profit,
    margin: revenue.lte(0) ? null : +profit.times(100).div(revenue).toFixed(2),
    units: rows.reduce((n, row) => n + Number(row.units), 0),
  };
}

function summary(rows: Row[]) {
  const losses = [...group(rows, (r) => r.sku).values()].filter(
    (items) => totals(items).profit < 0,
  ).length;
  return { ...totals(rows), losses };
}
export const DAY = 86400000;

function byMarket(rows: Row[]) {
  return Object.fromEntries(
    [...group(rows, (r) => r.market)].map(([key, items]) => [
      key,
      totals(items),
    ]),
  );
}
export function report(
  rows: Row[],
  start: string,
  count: number,
  unallocated = 0,
  bounds: { first: string | null; date: string | null } = {
    first: rows.map((r) => r.date).sort()[0] ?? null,
    date:
      rows
        .map((r) => r.date)
        .sort()
        .at(-1) ?? null,
  },
): Report {
  const current = rows.filter((r) => r.date >= start);
  const previous = rows.filter((r) => r.date < start);
  const history = group(previous, (r) => r.sku);
  const dates = group(rows, (r) => r.date);
  function series(offset: number) {
    return Array.from({ length: count }, (_, i) => {
      const date = new Date(Date.parse(start) + DAY * (offset + i))
        .toISOString()
        .slice(0, 10);
      return { date, ...summary(dates.get(date) ?? []) };
    });
  }
  const currentPeriodComplete =
    !!bounds.first &&
    !!bounds.date &&
    bounds.first <= start &&
    bounds.date >=
      new Date(Date.parse(start) + (count - 1) * DAY)
        .toISOString()
        .slice(0, 10);
  const previousPeriodComplete =
    currentPeriodComplete &&
    bounds.first! <=
      new Date(Date.parse(start) - count * DAY).toISOString().slice(0, 10);
  const coverage = {
    availableFrom: bounds.first,
    availableTo: bounds.date,
    currentPeriodComplete,
    previousPeriodComplete,
  };
  const grouped = group(current, (r) => r.sku);
  if (previousPeriodComplete)
    for (const [sku, items] of history) {
      if (!grouped.has(sku) && items.some((r) => (r.sold ?? r.units) > 0))
        grouped.set(sku, []);
    }
  const products = [...grouped]
    .map(([sku, items]) => {
      const prior = history.get(sku) ?? [];
      const { name, category, imageUrl } = items[0] ?? prior[0];
      const previous = totals(prior);
      const stopped =
        previousPeriodComplete &&
        prior.some((r) => (r.sold ?? r.units) > 0) &&
        !items.some((r) => (r.sold ?? r.units) > 0);
      return {
        sku,
        name,
        category,
        imageUrl,
        stopped,
        markets: byMarket(items),
        previous,
        ...totals(items),
      };
    })
    .sort((a, b) => b.profit - a.profit);
  return {
    coverage,
    products,
    insights: insights(products, previousPeriodComplete),
    unallocated,
    current: summary(current),
    previous: summary(previous),
    days: series(0),
    previousDays: series(-count),
    markets: byMarket(current),
  };
}
