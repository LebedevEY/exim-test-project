const { fetch } = globalThis;
import assert from "node:assert/strict";
const base = "http://127.0.0.1:3080";
const { date } = await (await fetch(base + "/api/analytics/latest")).json();
const start = new Date(Date.parse(date) - 29 * 86400000)
  .toISOString()
  .slice(0, 10);
const url = base + "/api/analytics?start=" + start + "&end=" + date;
const [all, ozon, wb] = await Promise.all(
  ["", "&market=Ozon", "&market=Wildberries"].map(async (filter) => {
    const response = await fetch(url + filter);
    assert.equal(response.status, 200);
    return response.json();
  }),
);
assert.equal(all.days.length, 30);
assert.equal(all.products.length, 12);
for (const field of [
  "revenue",
  "profit",
  "units",
  "commission",
  "ads",
  "cost",
  "logistics",
]) {
  assert.ok(
    Math.abs(all.current[field] - ozon.current[field] - wb.current[field]) <
      0.001,
    field,
  );
}
assert.equal((await fetch(url + "&market=Invalid")).status, 400);
assert.equal((await fetch(base + "/docs-json")).status, 200);
assert.equal((await fetch(base)).status, 200);
assert.equal((await fetch(base + "/health")).status, 200);
assert.equal(
  (await fetch(base + "/api/analytics?start=2026-02-30&end=2026-03-01")).status,
  400,
);
assert.equal(
  (await fetch(base + "/api/analytics?start=2026-01-01&end=2026-05-01")).status,
  400,
);
assert.equal(all.previousDays.length, 30);
assert.equal(all.markets.Ozon.profit, ozon.current.profit);
assert.equal(all.markets.Wildberries.profit, wb.current.profit);
const schema = await (await fetch(base + "/docs-json")).json();
assert.ok(schema.components.schemas.ReportDto.properties.previousDays);
assert.equal(
  all.current.losses,
  all.products.filter((p) => p.profit < 0).length,
);
assert.equal(
  all.days.reduce((sum, d) => sum + d.units, 0),
  all.current.units,
);
assert.equal((await fetch(base + "/products")).status, 200);
