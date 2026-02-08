import { Module } from "@nestjs/common";
import { SessionsController } from "./sessions.controller";
import { SessionsService } from "./sessions.service";
import { AuditModule } from "../audit/audit.module";
import { PatientsModule } from "../patients/patients.module";

@Module({
  imports: [AuditModule, PatientsModule],
  controllers: [SessionsController],
  providers: [SessionsService]
})
export class SessionsModule {}
