import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Marketplace } from "./Marketplace";
import { Listing } from "./Listing";
@Module({
  imports: [TypeOrmModule.forFeature([Marketplace, Listing])],
  exports: [TypeOrmModule],
})
export class MarketplacesModule {}
