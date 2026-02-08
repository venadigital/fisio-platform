import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class CreateExerciseCompletionDto {
  @IsString()
  planItemId!: string;

  @IsDateString()
  completedAt!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  difficulty!: number;

  @IsBoolean()
  painDuring!: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  painIntensity?: number;
}
