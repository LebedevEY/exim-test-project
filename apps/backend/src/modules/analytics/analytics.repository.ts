import { Injectable } from "@nestjs/common";
import { DataSource, EntityManager } from "typeorm";
import type { Row } from "./domain/unit-economics";
import type { Period } from "./dto/period";

@Injectable()
export class AnalyticsRepository {
  constructor(private db: DataSource) {}
  latest() {
    return this.bounds(this.db.manager);
  }
  private async bounds(db: EntityManager, market?: string) {
    const [row] = await db.query<
      { first: string | null; date: string | null }[]
    >(
      `
 WITH ranges AS (
 SELECT min(sold_on) first,max(sold_on) last FROM sale s JOIN listing l ON s.listing_id=l.id WHERE ($1::text IS NULL OR l.market=$1)
 UNION ALL SELECT min(returned_on),max(returned_on) FROM sale_return r JOIN sale s ON r.sale_id=s.id JOIN listing l ON l.id=s.listing_id WHERE ($1::text IS NULL OR l.market=$1)
 UNION ALL SELECT min(booked_on),max(booked_on) FROM financial_operation f LEFT JOIN sale s ON f.sale_id=s.id JOIN listing l ON l.id=coalesce(f.listing_id,s.listing_id) WHERE ($1::text IS NULL OR l.market=$1)
 ) SELECT min(first)::text first,max(last)::text date FROM ranges`,
      [market ?? null],
    );
    return row;
  }
  snapshot(period: Period, count: number) {
    return this.db.manager.transaction("REPEATABLE READ", async (manager) => ({
      bounds: await this.bounds(manager, period.market),
      rows: await this.read(manager, period, count),
      unallocated: await this.unallocated(manager, period),
    }));
  }
  private async read(
    db: EntityManager,
    { start, end, market }: Period,
    count: number,
  ) {
    const params = [start, count, end, market ?? null];
    // Union independent events before grouping so neither returns nor fees multiply sales.
    return db.query<Row[]>(
      `
 WITH events AS (
 SELECT sold_on AS day,listing_id,qty,qty AS sold,price*qty revenue,unit_cost*qty cost,NULL::text kind,0 amount
 FROM sale WHERE sold_on BETWEEN $1::date-$2::integer AND $3::date
 UNION ALL
 SELECT r.returned_on,s.listing_id,-r.qty,0,-s.price*r.qty,-s.unit_cost*r.qty,NULL,0
 FROM sale_return r JOIN sale s ON s.id=r.sale_id
 WHERE returned_on BETWEEN $1::date-$2::integer AND $3::date
 UNION ALL
 SELECT f.booked_on,coalesce(f.listing_id,s.listing_id),0,0,0,0,f.kind,f.amount
 FROM financial_operation f LEFT JOIN sale s ON s.id=f.sale_id
 WHERE booked_on BETWEEN $1::date-$2::integer AND $3::date
 AND (f.listing_id IS NOT NULL OR f.sale_id IS NOT NULL)
 )
 SELECT day::text AS date,l.market,p.sku,p.name,p.category,p.image_url AS "imageUrl",
 sum(sold)::int sold,sum(qty)::int units,sum(revenue) revenue,sum(cost) cost,
 coalesce(sum(amount) FILTER(WHERE kind='commission'),0) commission,
 coalesce(sum(amount) FILTER(WHERE kind='logistics'),0) logistics,
 coalesce(sum(amount) FILTER(WHERE kind='ads'),0) ads,
 coalesce(sum(amount) FILTER(WHERE kind NOT IN ('commission','logistics','ads')),0) other
 FROM events JOIN listing l ON l.id=listing_id JOIN product p ON p.id=l.product_id
 WHERE ($4::text IS NULL OR l.market=$4)
 GROUP BY day,l.market,p.id ORDER BY day,l.market,p.id`,
      params,
    );
  }
  private async unallocated(db: EntityManager, { start, end, market }: Period) {
    const [row] = await db.query<{ total: string }[]>(
      `SELECT coalesce(sum(amount),0) total FROM financial_operation
 WHERE booked_on BETWEEN $1 AND $2 AND sale_id IS NULL AND listing_id IS NULL
 AND ($3::text IS NULL OR market=$3)`,
      [start, end, market ?? null],
    );
    return Number(row.total);
  }
}
