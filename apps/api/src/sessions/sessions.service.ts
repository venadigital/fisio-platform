import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { RequestUser } from "../common/types";
import { PatientsService } from "../patients/patients.service";
import { RoleKey } from "@fisio/shared";

@Injectable()
export class SessionsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private patientsService: PatientsService
  ) {}

  async list(user: RequestUser, patientId: string) {
    await this.patientsService.assertPatientAccess(user, patientId, true);
    const sessions = await this.prisma.session.findMany({
      where: { patientId },
      include: { interventions: true },
      orderBy: { occurredAt: "desc" }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "READ",
      resourceType: "SessionList",
      resourceId: patientId
    });

    return sessions;
  }

  async create(user: RequestUser, patientId: string, data: {
    occurredAt: string;
    notes?: string;
    objective?: string;
    interventions: { type: string; notes?: string; durationMin?: number }[];
  }) {
    if (!user.roles.some((role) => [RoleKey.PHYSIOTHERAPIST, RoleKey.PHYSIATRIST].includes(role))) {
      throw new ForbiddenException("Solo profesionales pueden registrar sesiones");
    }

    await this.patientsService.assertPatientAccess(user, patientId, true);

    const provider = await this.prisma.provider.findFirst({ where: { userId: user.id } });
    if (!provider) {
      throw new NotFoundException("Proveedor no encontrado");
    }

    const session = await this.prisma.session.create({
      data: {
        clinicId: user.clinicId,
        patientId,
        providerId: provider.id,
        occurredAt: new Date(data.occurredAt),
        notes: data.notes,
        objective: data.objective,
        interventions: {
          create: data.interventions.map((intervention) => ({
            type: intervention.type,
            notes: intervention.notes,
            durationMin: intervention.durationMin
          }))
        }
      },
      include: { interventions: true }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "CREATE",
      resourceType: "Session",
      resourceId: session.id
    });

    return session;
  }
}
