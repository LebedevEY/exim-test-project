import { ApiProperty } from "@nestjs/swagger";
import type { Metrics, Report, Insight, InsightType } from "@expim/contracts";
class MetricsDto implements Metrics {
  @ApiProperty() revenue!: number;
  @ApiProperty() profit!: number;
  @ApiProperty({ type: Number, nullable: true }) margin!: number | null;
  @ApiProperty() units!: number;
  @ApiProperty() cost!: number;
  @ApiProperty() commission!: number;
  @ApiProperty() logistics!: number;
  @ApiProperty() ads!: number;
  @ApiProperty() other!: number;
}
class SummaryDto extends MetricsDto {
  @ApiProperty() losses!: number;
}
class DayDto extends SummaryDto {
  @ApiProperty() date!: string;
}
class MarketsDto {
  @ApiProperty({ required: false }) Ozon?: MetricsDto;
  @ApiProperty({ required: false }) Wildberries?: MetricsDto;
}
class ProductDto extends MetricsDto {
  @ApiProperty({ required: false }) imageUrl?: string;
  @ApiProperty() stopped!: boolean;
  @ApiProperty() name!: string;
  @ApiProperty() sku!: string;
  @ApiProperty() category!: string;
  @ApiProperty() markets!: MarketsDto;
  @ApiProperty() previous!: MetricsDto;
}
class CoverageDto {
  @ApiProperty({ type: String, nullable: true }) availableFrom!: string | null;
  @ApiProperty({ type: String, nullable: true }) availableTo!: string | null;
  @ApiProperty() currentPeriodComplete!: boolean;
  @ApiProperty() previousPeriodComplete!: boolean;
}
class InsightDto implements Insight {
  @ApiProperty({
    enum: [
      "loss",
      "stopped",
      "marginDrop",
      "adGrowth",
      "marketGap",
      "lowMargin",
    ],
  })
  type!: InsightType;
  @ApiProperty({ enum: ["critical", "warning", "info"] })
  severity!: Insight["severity"];
  @ApiProperty() sku!: string;
  @ApiProperty({ type: Number, nullable: true }) currentValue!: number | null;
  @ApiProperty({ type: Number, nullable: true }) previousValue!: number | null;
  @ApiProperty() impact!: number;
}
export class ReportDto implements Report {
  @ApiProperty() coverage!: CoverageDto;
  @ApiProperty({ type: [InsightDto] }) insights!: InsightDto[];
  @ApiProperty() current!: SummaryDto;
  @ApiProperty() previous!: SummaryDto;
  @ApiProperty({ type: [DayDto] }) days!: DayDto[];
  @ApiProperty({ type: [DayDto] }) previousDays!: DayDto[];
  @ApiProperty({ type: [ProductDto] }) products!: ProductDto[];
  @ApiProperty() markets!: MarketsDto;
  @ApiProperty() unallocated!: number;
}
