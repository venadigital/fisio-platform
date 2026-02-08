import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { RequestUser } from "../common/types";
import { PatientsService } from "../patients/patients.service";

@Injectable()
export class ConsentsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private patientsService: PatientsService
  ) {}

  async create(user: RequestUser, patientId: string, version: string) {
    await this.patientsService.assertPatientAccess(user, patientId, false);

    const consent = await this.prisma.consent.create({
      data: {
        patientId,
        version,
        acceptedAt: new Date()
      }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "CREATE",
      resourceType: "Consent",
      resourceId: consent.id
    });

    return consent;
  }
}
