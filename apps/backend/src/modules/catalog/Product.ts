import { Column, Entity, PrimaryColumn } from "typeorm";
@Entity("product")
export class Product {
  @Column({ name: "image_url", type: "text", nullable: true }) imageUrl!:
    string | null;
  @PrimaryColumn({ name: "id", type: "integer" }) id!: number;
  @Column({ name: "sku", type: "text" }) sku!: string;
  @Column({ name: "name", type: "text" }) name!: string;
  @Column({ name: "category", type: "text" }) category!: string;
}
