import { Entity, PrimaryColumn } from "typeorm";
@Entity("marketplace")
export class Marketplace {
  @PrimaryColumn({ name: "name", type: "text" }) name!: string;
}
