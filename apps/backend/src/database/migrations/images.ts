import type { MigrationInterface, QueryRunner } from "typeorm";
export class Images1790000000002 implements MigrationInterface {
  async up(db: QueryRunner) {
    await db.query("ALTER TABLE product ADD COLUMN image_url text");
  }
  async down(db: QueryRunner) {
    await db.query("ALTER TABLE product DROP COLUMN image_url");
  }
}
