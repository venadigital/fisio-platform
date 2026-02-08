import { Type } from "class-transformer";
import { IsArray, IsDateString, IsInt, IsOptional, IsString, ValidateNested } from "class-validator";

class InterventionDto {
  @IsString()
  type!: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsInt()
  durationMin?: number;
}

export class CreateSessionDto {
  @IsDateString()
  occurredAt!: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  objective?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InterventionDto)
  interventions!: InterventionDto[];
}
