import { Type } from "class-transformer";
import { IsArray, IsDateString, IsInt, IsObject, IsOptional, IsString, ValidateNested } from "class-validator";

class PlanItemDto {
  @IsString()
  exerciseId!: string;

  @IsObject()
  dose!: Record<string, unknown>;

  @IsOptional()
  @IsInt()
  dayOfWeek?: number;
}

export class CreateExercisePlanDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  goal?: string;

  @IsDateString()
  startDate!: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlanItemDto)
  items!: PlanItemDto[];
}
