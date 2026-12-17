import type { Product } from "@expim/contracts";
import { costs } from "../shared/format";

export interface Column {
  label: string;
  kind: "text" | "money" | "units" | "percent";
  read: (p: Product) => number | string | null | undefined;
  emphasis?: boolean;
}
export function columns(products: Product[]): Column[] {
  const result: Column[] = [
    { label: "Артикул", kind: "text", read: (p) => p.sku },
    { label: "Товар", kind: "text", read: (p) => p.name },
    { label: "Продано, шт.", kind: "units", read: (p) => p.units },
    { label: "Выручка, ₽", kind: "money", read: (p) => p.revenue },
  ];
  for (const [key, title] of costs) {
    if (products.some((p) => !!p[key]))
      result.push({ label: title + ", ₽", kind: "money", read: (p) => p[key] });
  }
  result.push({
    label: "Прибыль, ₽",
    kind: "money",
    read: (p) => p.profit,
    emphasis: true,
  });
  if (products.some((p) => p.margin != null))
    result.push({
      label: "Маржа, %",
      kind: "percent",
      read: (p) => p.margin,
      emphasis: true,
    });
  const markets = (["Ozon", "Wildberries"] as const).filter((m) =>
    products.some((p) => p.markets[m] != null),
  );
  if (markets.length > 1)
    for (const m of markets)
      result.push({
        label: "Прибыль " + m + ", ₽",
        kind: "money",
        read: (p) => p.markets[m]?.profit,
      });
  if (products.some((p) => p.stopped))
    result.push({
      label: "Продажи ранее, шт.",
      kind: "units",
      read: (p) => p.previous.units,
    });
  return result;
}
function csvCell(value: ReturnType<Column["read"]>) {
  if (typeof value === "number") return String(value).replace(".", ",");
  const text = (value ?? "—")
    .replace(/^(?=\s*[=+@-])/, "’")
    .replaceAll('"', '""');
  return '"' + text + '"';
}
export function csvRows(products: Product[]) {
  const fields = columns(products);
  return [
    fields.map((c) => csvCell(c.label)).join(";"),
    ...products.map((p) => fields.map((c) => csvCell(c.read(p))).join(";")),
  ].join("\r\n");
}
export interface ExportOptions {
  start: string;
  end: string;
  market: string;
  selection: boolean;
}
export async function download(
  products: Product[],
  options: ExportOptions,
  format: "csv" | "xlsx",
) {
  const { start, end, market, selection } = options;
  const blob =
    format === "csv"
      ? new Blob(["\uFEFF", csvRows(products)], {
          type: "text/csv;charset=utf-8",
        })
      : await (await import("./workbook")).workbook(products, options);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download =
    [
      "EXPIM",
      start,
      end,
      market || "all",
      selection ? "selection" : "report",
    ].join("-") +
    "." +
    format;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
