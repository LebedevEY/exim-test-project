import { MigrationInterface, QueryRunner } from "typeorm";

export class Schema1790000000000 implements MigrationInterface {
  async up(db: QueryRunner) {
    await db.query(`
 CREATE TABLE product(id integer PRIMARY KEY,sku text UNIQUE NOT NULL,name text NOT NULL,category text NOT NULL);
 CREATE TABLE marketplace(name text PRIMARY KEY);
 CREATE TABLE listing(id integer PRIMARY KEY, product_id integer NOT NULL REFERENCES product,market text NOT NULL REFERENCES marketplace,external_id text NOT NULL, UNIQUE(market,external_id));
 CREATE TABLE sale(id serial PRIMARY KEY,listing_id integer NOT NULL REFERENCES listing,sold_on date NOT NULL,qty integer NOT NULL CHECK(qty>0),price numeric(14,2) NOT NULL,unit_cost numeric(14,2) NOT NULL);
 CREATE INDEX sale_date ON sale(sold_on,listing_id);
 CREATE TABLE sale_return(sale_id integer PRIMARY KEY REFERENCES sale, qty integer NOT NULL CHECK(qty>0));
 CREATE TABLE expense(sale_id integer REFERENCES sale,kind text CHECK(kind IN ('commission','ads','logistics')),amount numeric(14,2) NOT NULL,PRIMARY KEY(sale_id,kind));
 `);
  }
  async down(db: QueryRunner) {
    await db.query(
      "DROP TABLE expense,sale_return,sale,listing,marketplace,product",
    );
  }
}
