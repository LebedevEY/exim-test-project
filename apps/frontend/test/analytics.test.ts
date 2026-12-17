import { it, expect } from "vitest";
import type { Report, Product } from "@expim/contracts";
import { buckets, change } from "../src/entities/trends";
import { csvRows } from "../src/features/export";
import { filterProducts } from "../src/entities/report";

it("distinguishes a partial week from a full week", () => {
  const days = Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
  })) as Report["days"];
  const weeks = buckets(days, true);
  expect(weeks.map((b) => b.items.length)).toEqual([7, 7, 7, 7, 2]);
  expect(weeks.at(-1)?.partial).toBe(true);
  expect(buckets(days, false).some((b) => b.partial)).toBe(false);
});
it("reports a recovery from a loss with a positive sign", () => {
  expect(change(50, -100, false)).toBe(150);
  expect(change(20, 0, false)).toBeNull();
  expect(change(4, 0, true)).toBe(4);
});
it("exports only matching SKUs with quoted names", () => {
  const items = [
    { name: 'Audio "X"', category: "Sound", sku: "A", profit: -1, markets: {} },
    { name: "B", category: "Sound", sku: "B", profit: 2, markets: {} },
  ] as Product[];
  const csv = csvRows(
    filterProducts(items, new URLSearchParams("filter=loss&category=Sound")),
  );
  expect(csv.split("\r\n")).toHaveLength(2);
  expect(csv).toContain('"Audio ""X"""');
  expect(csvRows([]).split("\r\n")).toHaveLength(1);
});
import ExcelJS from "exceljs";
import { workbook } from "../src/features/workbook";
import { columns } from "../src/features/export";
it("round trips styled XLSX with numeric money, percentages and no redundant columns", async () => {
  const p = {
    name: "Колонка",
    sku: "EX-1",
    units: 3,
    profit: -5,
    margin: -2.5,
    revenue: 200,
    cost: 205,
    other: 0,
    markets: { Ozon: { profit: -5 } },
  } as Product;
  const file = await workbook([p], {
    start: "2026-01-01",
    end: "2026-01-31",
    market: "Ozon",
    selection: true,
  });
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(await file.arrayBuffer());
  const sheet = book.worksheets[0];
  expect(sheet.columnCount).toBe(7);
  expect(sheet.getCell("F4").value).toBe(-5);
  expect(sheet.getCell("G4").value).toBe(-0.025);
  expect(sheet.getCell("G4").numFmt).toContain("%");
  expect(sheet.views[0].state).toBe("frozen");
  expect(sheet.autoFilter).toBeTruthy();
  expect(
    columns([p]).some((c) => /Прочие|Ozon|Wildberries/.test(c.label)),
  ).toBe(false);
});
