import { Module } from "@nestjs/common";
import { ConsentsController } from "./consents.controller";
import { ConsentsService } from "./consents.service";
import { AuditModule } from "../audit/audit.module";
import { PatientsModule } from "../patients/patients.module";

@Module({
  imports: [AuditModule, PatientsModule],
  controllers: [ConsentsController],
  providers: [ConsentsService]
})
export class ConsentsModule {}
