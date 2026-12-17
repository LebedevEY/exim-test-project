import { Controller, Get, Query } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { Period } from "./dto/period";
import { ReportDto } from "./dto/report";
import { AnalyticsService } from "./analytics.service";
@Controller("api/analytics")
export class AnalyticsController {
  constructor(private service: AnalyticsService) {}
  @Get("latest")
  @ApiOkResponse({
    schema: {
      type: "object",
      properties: {
        first: { type: "string", format: "date", nullable: true },
        date: { type: "string", format: "date", nullable: true },
      },
    },
  })
  latest() {
    return this.service.latest();
  }
  @Get()
  @ApiOkResponse({ type: ReportDto })
  read(@Query() period: Period) {
    return this.service.read(period);
  }
}
