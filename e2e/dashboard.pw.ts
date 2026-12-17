import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("losses, filters, deep links, drawer and CSV", async ({ page }) => {
  await page.goto("/");
  await page.getByText("К товарам", { exact: false }).click();
  await expect(page).toHaveURL(/filter=loss/);
  await page.reload();
  await expect(page).toHaveURL(/products.*filter=loss/);
  await page.getByPlaceholder(/Поиск/).fill("EX-1009");
  await page.getByRole("button", { name: /Кабель USB/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Wildberries");
  await page.keyboard.press("Escape");
  await page.getByText("Экспорт").click();
  const pending = page.waitForEvent("download");
  await page
    .getByText(/Текущая выборка · 1$/)
    .last()
    .click();
  const csv = await readFile(await (await pending).path(), "utf8");
  expect(csv.split("\r\n")).toHaveLength(2);
  expect(csv).toContain("EX-1009");
});
test("period comparison and financial pages", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByText("По неделям").click();
  await expect(page.getByText(/Неполная неделя/)).toContainText("2 дн.");
  await page.getByText("Сравнить", { exact: true }).click();
  await page.getByRole("link", { name: "Расходы" }).click();
  await expect(page.getByText("Расходы по статьям")).toBeVisible();
  await page.getByRole("link", { name: "Маркетплейсы" }).click();
  await expect(page.getByText("Сравнение площадок")).toBeVisible();
});
test("mobile cards show profit without horizontal scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/products");
  await expect(page.getByRole("button", { name: /Кабель USB/ })).toContainText(
    "Прибыль",
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});
test("custom date range persists and empty dates are safe", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: /\d+ .*—/ }).click();
  await page.getByLabel("Начало").fill("2000-01-01");
  await page.getByLabel("Конец").fill("2000-05-01");
  await expect(page.getByText("Применить")).toBeDisabled();
  await page.getByLabel("Конец").fill("2000-01-14");
  await page.getByText("Применить").click();
  await expect(page).toHaveURL(/start=2000-01-01/);
  await page.reload();
  await expect(
    page.getByText("За выбранный период операций нет"),
  ).toBeVisible();
});
test("analytics insights lead to the matching SKU", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByText(/Все отклонения/).click();
  await page
    .getByRole("dialog")
    .getByRole("button")
    .filter({ hasText: /марж|реклам/i })
    .first()
    .click();
  await expect(page).toHaveURL(/q=EX-/);
  await expect(page.getByPlaceholder(/Поиск/)).toHaveValue(/^EX-/);
});
test("single-market XLSX downloads successfully", async ({ page }) => {
  await page.goto("/products?market=Ozon");
  await page.getByText("Экспорт").click();
  const pending = page.waitForEvent("download");
  await page
    .getByText(/^Полный отчёт · 12$/)
    .first()
    .click();
  const file = await pending;
  expect(file.suggestedFilename()).toMatch(/Ozon-report.xlsx$/);
  expect((await readFile(await file.path())).subarray(0, 2).toString()).toBe(
    "PK",
  );
});
