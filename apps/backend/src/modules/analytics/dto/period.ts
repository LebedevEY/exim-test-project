import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsDateString, Matches, IsOptional } from "class-validator";
export class Period {
  @ApiProperty({ example: "2026-12-01" })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  start!: string;
  @ApiProperty({ example: "2026-12-17" })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  end!: string;
  @ApiPropertyOptional({ enum: ["Ozon", "Wildberries"] })
  @IsOptional()
  @IsIn(["Ozon", "Wildberries"])
  market?: string;
}
