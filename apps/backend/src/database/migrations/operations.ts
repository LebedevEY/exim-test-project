import { MigrationInterface, QueryRunner } from "typeorm";

// Forward-only: collapsing partial returns would discard accounting dates.
export class Operations1790000000001 implements MigrationInterface {
  async down(): Promise<void> {
    throw new Error("Restore a backup to preserve dated financial events");
  }
  async up(db: QueryRunner) {
    await db.query(`
 ALTER TABLE sale_return DROP CONSTRAINT sale_return_pkey,
 ADD COLUMN id serial PRIMARY KEY, ADD COLUMN returned_on date;
 UPDATE sale_return r SET returned_on=s.sold_on FROM sale s WHERE s.id=r.sale_id;
 ALTER TABLE sale_return ALTER COLUMN returned_on SET NOT NULL;
 CREATE INDEX return_date ON sale_return(returned_on,sale_id);
 ALTER TABLE sale ADD COLUMN returned_qty integer NOT NULL DEFAULT 0,
 ADD CHECK(returned_qty BETWEEN 0 AND qty);
 UPDATE sale s SET returned_qty=r.qty FROM sale_return r WHERE s.id=r.sale_id;

 CREATE FUNCTION adjust_returns() RETURNS trigger LANGUAGE plpgsql AS $$
 BEGIN
 IF TG_OP <> 'INSERT' THEN
 UPDATE sale SET returned_qty=returned_qty-OLD.qty WHERE id=OLD.sale_id;
 END IF;
 IF TG_OP <> 'DELETE' THEN
 UPDATE sale SET returned_qty=returned_qty+NEW.qty
 WHERE id=NEW.sale_id AND sold_on<=NEW.returned_on;
 IF NOT FOUND THEN RAISE EXCEPTION 'Invalid sale or return date'; END IF;
 END IF;
 RETURN NULL;
 END $$;
 CREATE TRIGGER check_returns AFTER INSERT OR UPDATE OR DELETE ON sale_return
 FOR EACH ROW EXECUTE FUNCTION adjust_returns();

 CREATE TABLE financial_operation (
 id serial PRIMARY KEY, booked_on date NOT NULL,
 sale_id integer REFERENCES sale, listing_id integer REFERENCES listing,
 market text REFERENCES marketplace, product_id integer REFERENCES product,
 CHECK(num_nonnulls(sale_id,listing_id,market,product_id)<=1),
 kind text NOT NULL CHECK(kind IN ('commission','ads','logistics','storage','penalty','acceptance','adjustment','service')),
 amount numeric(14,2) NOT NULL);
 CREATE INDEX operation_date ON financial_operation(booked_on,sale_id);
 INSERT INTO financial_operation(sale_id,booked_on,kind,amount)
 SELECT sale_id,sold_on,kind,amount FROM expense JOIN sale ON sale_id=sale.id;
 ALTER TABLE expense RENAME TO expense_archive;
 `);
  }
}
