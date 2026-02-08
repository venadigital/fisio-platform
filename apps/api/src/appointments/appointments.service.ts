import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { RequestUser } from "../common/types";
import { AppointmentStatus, RoleKey } from "@fisio/shared";

@Injectable()
export class AppointmentsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  private canManage(user: RequestUser) {
    return user.roles.some((role) => [RoleKey.RECEPTION, RoleKey.PHYSIOTHERAPIST, RoleKey.PHYSIATRIST, RoleKey.CLINICAL_DIRECTOR, RoleKey.SUPERADMIN].includes(role));
  }

  async list(user: RequestUser) {
    if (!this.canManage(user)) {
      throw new ForbiddenException("No autorizado");
    }

    return this.prisma.appointment.findMany({
      where: { clinicId: user.clinicId },
      orderBy: { scheduledAt: "asc" },
      take: 200,
      include: { patient: true, provider: { include: { user: true } } }
    });
  }

  async create(user: RequestUser, data: {
    patientId: string;
    providerId: string;
    scheduledAt: string;
    status?: AppointmentStatus;
    notes?: string;
  }) {
    if (!this.canManage(user)) {
      throw new ForbiddenException("No autorizado");
    }

    const [patient, provider] = await Promise.all([
      this.prisma.patient.findUnique({ where: { id: data.patientId } }),
      this.prisma.provider.findUnique({ where: { id: data.providerId } })
    ]);

    if (!patient || !provider || patient.clinicId !== user.clinicId || provider.clinicId !== user.clinicId) {
      throw new NotFoundException("Paciente o profesional no encontrado");
    }

    const appointment = await this.prisma.appointment.create({
      data: {
        clinicId: user.clinicId,
        patientId: data.patientId,
        providerId: data.providerId,
        scheduledAt: new Date(data.scheduledAt),
        status: data.status ?? AppointmentStatus.SCHEDULED,
        notes: data.notes
      }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "CREATE",
      resourceType: "Appointment",
      resourceId: appointment.id
    });

    return appointment;
  }

  async update(user: RequestUser, id: string, data: {
    scheduledAt?: string;
    status?: AppointmentStatus;
    notes?: string;
  }) {
    if (!this.canManage(user)) {
      throw new ForbiddenException("No autorizado");
    }

    const existing = await this.prisma.appointment.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Cita no encontrada");
    }

    const appointment = await this.prisma.appointment.update({
      where: { id },
      data: {
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined,
        status: data.status,
        notes: data.notes
      }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "UPDATE",
      resourceType: "Appointment",
      resourceId: appointment.id
    });

    return appointment;
  }
}
