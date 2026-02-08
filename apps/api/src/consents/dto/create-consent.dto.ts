import { IsString } from "class-validator";

export class CreateConsentDto {
  @IsString()
  patientId!: string;

  @IsString()
  version!: string;
}
