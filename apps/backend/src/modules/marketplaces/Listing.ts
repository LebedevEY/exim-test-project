import { Column, Entity, PrimaryColumn } from "typeorm";
@Entity("listing")
export class Listing {
  @PrimaryColumn({ name: "id", type: "integer" }) id!: number;
  @Column({ name: "product_id", type: "integer" }) productId!: number;
  @Column({ name: "market", type: "text" }) market!: string;
  @Column({ name: "external_id", type: "text" }) externalId!: string;
}
