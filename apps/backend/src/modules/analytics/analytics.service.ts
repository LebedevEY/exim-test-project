import { BadRequestException, Injectable } from "@nestjs/common";
import { AnalyticsRepository } from "./analytics.repository";
import { Period } from "./dto/period";
import { DAY, report } from "./domain/unit-economics";
@Injectable()
export class AnalyticsService {
  constructor(private repository: AnalyticsRepository) {}
  latest() {
    return this.repository.latest();
  }
  async read(period: Period) {
    const count = (Date.parse(period.end) - Date.parse(period.start)) / DAY + 1;
    if (count < 1 || count > 90)
      throw new BadRequestException("Период от 1 до 90 дней");
    const { rows, unallocated, bounds } = await this.repository.snapshot(
      period,
      count,
    );
    return report(rows, period.start, count, unallocated, bounds);
  }
}
