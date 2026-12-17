import { Images1790000000002 } from "./database/migrations/images";
import { Module, Controller, Get } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { validate } from "./config/environment";
import { AnalyticsModule } from "./modules/analytics/analytics.module";
import { CatalogModule } from "./modules/catalog/catalog.module";
import { MarketplacesModule } from "./modules/marketplaces/marketplaces.module";
import { SalesModule } from "./modules/sales/sales.module";
import { FinanceModule } from "./modules/finance/finance.module";
import { Schema1790000000000 } from "./database/migrations/schema";
import { Operations1790000000001 } from "./database/migrations/operations";
@Controller()
class HealthController {
  constructor(private db: DataSource) {}
  @Get("health") async check() {
    await this.db.query("SELECT 1");
    return { status: "ok" };
  }
}
@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: "postgres" as const,
        url: config.getOrThrow<string>("DATABASE_URL"),
        autoLoadEntities: true,
        migrations: [
          Schema1790000000000,
          Operations1790000000001,
          Images1790000000002,
        ],
        migrationsRun: true,
      }),
    }),
    CatalogModule,
    MarketplacesModule,
    SalesModule,
    FinanceModule,
    AnalyticsModule,
  ],
})
export class AppModule {}
