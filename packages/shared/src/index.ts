import { z } from "zod";

export enum RoleKey {
  PATIENT = "PATIENT",
  PHYSIOTHERAPIST = "PHYSIOTHERAPIST",
  PHYSIATRIST = "PHYSIATRIST",
  RECEPTION = "RECEPTION",
  CLINICAL_DIRECTOR = "CLINICAL_DIRECTOR",
  SUPERADMIN = "SUPERADMIN"
}

export enum ProviderType {
  PHYSIOTHERAPIST = "PHYSIOTHERAPIST",
  PHYSIATRIST = "PHYSIATRIST"
}

export enum AppointmentStatus {
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
  NO_SHOW = "NO_SHOW",
  COMPLETED = "COMPLETED",
  SCHEDULED = "SCHEDULED"
}

export enum PainTrigger {
  EXERCISE = "EXERCISE",
  SITTING = "SITTING",
  RUNNING = "RUNNING",
  LIFTING = "LIFTING",
  SLEEPING = "SLEEPING",
  STRESS = "STRESS",
  OTHER = "OTHER"
}

export enum PainDurationRange {
  MINUTES_0_10 = "MINUTES_0_10",
  MINUTES_10_30 = "MINUTES_10_30",
  MINUTES_30_60 = "MINUTES_30_60",
  HOURS_1_3 = "HOURS_1_3",
  HOURS_3_PLUS = "HOURS_3_PLUS"
}

export enum NotificationChannel {
  PUSH = "PUSH",
  EMAIL = "EMAIL",
  WHATSAPP = "WHATSAPP"
}

export enum NotificationStatus {
  PENDING = "PENDING",
  SENT = "SENT",
  FAILED = "FAILED"
}

export const painEventSchema = z.object({
  occurredAt: z.string().datetime(),
  location: z.string().min(1),
  intensity: z.number().int().min(0).max(10),
  trigger: z.nativeEnum(PainTrigger).optional(),
  duration: z.nativeEnum(PainDurationRange).optional(),
  note: z.string().max(500).optional()
});

export const exerciseCompletionSchema = z.object({
  planItemId: z.string().min(1),
  completedAt: z.string().datetime(),
  difficulty: z.number().int().min(1).max(5),
  painDuring: z.boolean(),
  painIntensity: z.number().int().min(0).max(10).optional()
});

export type PainEventInput = z.infer<typeof painEventSchema>;
export type ExerciseCompletionInput = z.infer<typeof exerciseCompletionSchema>;
