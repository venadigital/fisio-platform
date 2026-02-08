import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { PatientsModule } from "./patients/patients.module";
import { ExercisesModule } from "./exercises/exercises.module";
import { PlansModule } from "./plans/plans.module";
import { SessionsModule } from "./sessions/sessions.module";
import { AppointmentsModule } from "./appointments/appointments.module";
import { AuditModule } from "./audit/audit.module";
import { ConsentsModule } from "./consents/consents.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { ProvidersModule } from "./providers/providers.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    PatientsModule,
    ExercisesModule,
    PlansModule,
    SessionsModule,
    AppointmentsModule,
    AuditModule,
    ConsentsModule,
    NotificationsModule,
    ProvidersModule
  ],
  controllers: [AppController]
})
export class AppModule {}
