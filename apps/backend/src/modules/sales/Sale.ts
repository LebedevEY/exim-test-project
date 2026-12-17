import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
@Entity("sale")
export class Sale {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: "listing_id", type: "integer" }) listingId!: number;
  @Column({ name: "sold_on", type: "date" }) soldOn!: string;
  @Column({ name: "qty", type: "integer" }) qty!: number;
  @Column({ name: "price", type: "numeric" }) price!: string;
  @Column({ name: "unit_cost", type: "numeric" }) unitCost!: string;
  @Column({ name: "returned_qty", type: "integer" }) returnedQty!: number;
}
