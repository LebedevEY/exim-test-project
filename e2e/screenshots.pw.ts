import { test, expect } from "@playwright/test";
test.skip(!process.env.EXPIM_SCREENSHOTS, "Only for updating README");
test("capture demo screens", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1040 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const capture = async (name: string) => {
    await page.mouse.move(1, 1);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter((img) => img.loading !== "lazy" || img.complete)
          .map((img) => img.decode()),
      );
    });
    await page.screenshot({
      path: "docs/screenshots/" + name + ".png",
      animations: "disabled",
    });
  };
  await page.goto("/dashboard");
  await expect(page.getByText("EX-1002")).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  await capture("dashboard");
  await page.getByText("Экспорт").click();
  const pending = page.waitForEvent("download");
  await page
    .getByText(/^Полный отчёт · 12$/)
    .first()
    .click();
  await (await pending).saveAs("docs/EXPIM.xlsx");
  await page.goto("/products?filter=loss");
  await page.getByRole("button", { name: /EX-1009/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Wildberries");
  await capture("product");
  await page.goto("/marketplaces");
  await expect(page.getByText("EX-1002")).toBeVisible();
  await capture("markets");
});
