import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { PainDurationRange, PainTrigger } from "@fisio/shared";

export class CreatePainEventDto {
  @IsDateString()
  occurredAt!: string;

  @IsString()
  location!: string;

  @IsInt()
  @Min(0)
  @Max(10)
  intensity!: number;

  @IsOptional()
  @IsEnum(PainTrigger)
  trigger?: PainTrigger;

  @IsOptional()
  @IsEnum(PainDurationRange)
  duration?: PainDurationRange;

  @IsOptional()
  @IsString()
  note?: string;
}
