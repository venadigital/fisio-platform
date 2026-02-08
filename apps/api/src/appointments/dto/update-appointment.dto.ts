import { IsDateString, IsEnum, IsOptional, IsString } from "class-validator";
import { AppointmentStatus } from "@fisio/shared";

export class UpdateAppointmentDto {
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}
