import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
@Entity("sale_return")
export class SaleReturn {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: "sale_id", type: "integer" }) saleId!: number;
  @Column({ name: "qty", type: "integer" }) qty!: number;
  @Column({ name: "returned_on", type: "date" }) returnedOn!: string;
}
