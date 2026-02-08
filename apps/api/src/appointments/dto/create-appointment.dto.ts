import { IsDateString, IsEnum, IsOptional, IsString } from "class-validator";
import { AppointmentStatus } from "@fisio/shared";

export class CreateAppointmentDto {
  @IsString()
  patientId!: string;

  @IsString()
  providerId!: string;

  @IsDateString()
  scheduledAt!: string;

  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}
