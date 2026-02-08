import { IsDateString, IsObject, IsOptional, IsString } from "class-validator";

export class CreateNotificationEventDto {
  @IsOptional()
  @IsString()
  userId?: string;

  @IsString()
  eventType!: string;

  @IsObject()
  payload!: Record<string, unknown>;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string;
}
