import { Images1790000000002 } from "../dist/database/migrations/images.js";
import { DataSource } from "typeorm";
import assert from "node:assert/strict";
import { Schema1790000000000 } from "../dist/database/migrations/schema.js";
import { Operations1790000000001 } from "../dist/database/migrations/operations.js";
import { seed } from "../dist/database/seeds/demo.js";
import { AnalyticsRepository } from "../dist/modules/analytics/analytics.repository.js";
import { AnalyticsService } from "../dist/modules/analytics/analytics.service.js";

const source = await new DataSource({
  type: "postgres",
  url: "postgres://postgres:expim@127.0.0.1:56387/expim",
  extra: { max: 1 },
}).initialize();
const db = source.createQueryRunner();
await db.startTransaction();
try {
  await db.query(
    "CREATE SCHEMA expim_ephemeral; SET LOCAL search_path TO expim_ephemeral",
  );
  await new Schema1790000000000().up(db);
  await new Operations1790000000001().up(db);
  await new Images1790000000002().up(db);
  await seed({ transaction: (fn) => fn(db.manager) });
  const service = new AnalyticsService(new AnalyticsRepository(db));
  const { date } = await service.latest();
  assert.equal(
    (await service.read({ start: date, end: date })).products.length,
    12,
  );
  await db.query(`INSERT INTO sale(id,listing_id,sold_on,qty,price,unit_cost) VALUES(-1,2,'2000-01-01',5,100,60);
 INSERT INTO sale_return(sale_id,qty,returned_on) VALUES(-1,2,'2000-01-02'),(-1,1,'2000-01-03');
 INSERT INTO financial_operation(booked_on,kind,amount,listing_id) VALUES('2000-01-02','storage',10,2),('2000-01-02','ads',50,null)`);
  const result = await service.read({ start: "2000-01-01", end: "2000-01-03" });
  assert.equal(result.current.profit, 70);
  assert.equal(result.unallocated, 50);
  assert.deepEqual(
    result.days.map((d) => d.units),
    [5, -2, -1],
  );
  await assert.rejects(
    db.query(
      "INSERT INTO sale_return(sale_id,qty,returned_on) VALUES(-1,3,'2000-01-03')",
    ),
    { code: "23514" },
  );
} finally {
  await db.rollbackTransaction();
  await db.release();
  await source.destroy();
}
