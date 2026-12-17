import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const ExcelJS = createRequire(process.cwd() + "/apps/frontend/package.json")(
  "exceljs",
);
for (const [query, count, width] of [
  ["", 12, 12],
  ["market=Ozon", 12, 10],
  ["market=Wildberries", 12, 10],
  ["filter=loss", 2, 12],
] as const) {
  test("export matches visible data " + query, async ({ page }) => {
    await page.goto("/products?" + query);
    await expect(page.getByPlaceholder(/Поиск/)).toBeVisible();
    const files = [];
    for (const index of [0, 1]) {
      await page.getByText("Экспорт").click();
      const pending = page.waitForEvent("download");
      await page
        .getByText("Текущая выборка · " + count, { exact: true })
        .nth(index)
        .click();
      const file = await pending;
      files.push(await readFile(await file.path()));
    }
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(files[0]);
    const sheet = book.worksheets[0];
    const rows = files[1]
      .toString("utf8")
      .replace(/^\uFEFF/, "")
      .split("\r\n")
      .map((line) => line.split(";").map((v) => v.replace(/^"|"$/g, "")));
    expect(rows.length).toBe(count + 1);
    expect(sheet.rowCount).toBe(count + 3);
    expect(sheet.columnCount).toBe(width);
    expect(new Set(rows[0]).size).toBe(width);
    expect(rows[0]).not.toContain("Прочие, ₽");
    for (const [i, row] of rows.entries()) {
      expect(row).toHaveLength(width);
      for (const [j, value] of row.entries()) {
        expect(value.trim()).not.toBe("");
        const cell = sheet.getCell(i + 3, j + 1);
        if (typeof cell.value === "number") {
          expect(cell.value).toBeCloseTo(
            Number(value.replace(",", ".")) /
              (cell.numFmt.includes("%") ? 100 : 1),
            5,
          );
        } else expect(cell.value).toBe(value);
      }
    }
  });
}
