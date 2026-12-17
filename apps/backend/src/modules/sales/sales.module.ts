import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Sale } from "./Sale";
import { SaleReturn } from "./SaleReturn";
@Module({
  imports: [TypeOrmModule.forFeature([Sale, SaleReturn])],
  exports: [TypeOrmModule],
})
export class SalesModule {}
