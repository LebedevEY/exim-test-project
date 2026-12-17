import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
@Entity("financial_operation")
export class FinancialOperation {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: "booked_on", type: "date" }) bookedOn!: string;
  @Column({ name: "sale_id", type: "integer", nullable: true }) saleId!:
    number | null;
  @Column({ name: "listing_id", type: "integer", nullable: true }) listingId!:
    number | null;
  @Column({ name: "market", type: "text", nullable: true }) market!:
    string | null;
  @Column({ name: "product_id", type: "integer", nullable: true }) productId!:
    number | null;
  @Column({ name: "kind", type: "text" }) kind!: string;
  @Column({ name: "amount", type: "numeric" }) amount!: string;
}
