import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FinancialOperation } from "./FinancialOperation";
@Module({
  imports: [TypeOrmModule.forFeature([FinancialOperation])],
  exports: [TypeOrmModule],
})
export class FinanceModule {}
