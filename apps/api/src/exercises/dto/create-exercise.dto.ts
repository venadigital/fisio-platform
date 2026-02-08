import { IsArray, IsOptional, IsString, ArrayMinSize } from "class-validator";

export class CreateExerciseDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  videoUrl!: string;

  @IsString()
  keyPoints!: string;

  @IsString()
  commonErrors!: string;

  @IsArray()
  @ArrayMinSize(0)
  tags!: string[];
}
