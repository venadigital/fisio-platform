import { Module } from "@nestjs/common";
import { PlansController } from "./plans.controller";
import { PlansService } from "./plans.service";
import { AuditModule } from "../audit/audit.module";
import { PatientsModule } from "../patients/patients.module";

@Module({
  imports: [AuditModule, PatientsModule],
  controllers: [PlansController],
  providers: [PlansService]
})
export class PlansModule {}
