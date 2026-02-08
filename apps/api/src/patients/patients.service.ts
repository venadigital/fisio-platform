import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { RequestUser } from "../common/types";
import { RoleKey } from "@fisio/shared";
import * as crypto from "crypto";
import bcrypt from "bcryptjs";

@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  private hasRole(user: RequestUser, role: RoleKey) {
    return user.roles.includes(role);
  }

  async listPatients(user: RequestUser) {
    if (this.hasRole(user, RoleKey.PATIENT)) {
      const patient = await this.prisma.patient.findFirst({
        where: { userId: user.id }
      });
      return patient ? [patient] : [];
    }

    if (this.hasRole(user, RoleKey.PHYSIOTHERAPIST) || this.hasRole(user, RoleKey.PHYSIATRIST)) {
      return this.prisma.patient.findMany({
        where: {
          clinicId: user.clinicId,
          assignments: {
            some: { provider: { userId: user.id } }
          }
        },
        orderBy: { lastName: "asc" }
      });
    }

    return this.prisma.patient.findMany({
      where: { clinicId: user.clinicId },
      orderBy: { lastName: "asc" }
    });
  }

  async getPatient(user: RequestUser, patientId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
      include: {
        assignments: { include: { provider: { include: { user: true } } } }
      }
    });

    if (!patient) {
      throw new NotFoundException("Paciente no encontrado");
    }

    await this.assertPatientAccess(user, patientId);

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "READ",
      resourceType: "Patient",
      resourceId: patientId
    });

    return patient;
  }

  async createPatient(user: RequestUser, data: {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    birthDate?: string;
    providerId?: string;
  }) {
    if (!this.hasRole(user, RoleKey.RECEPTION) && !this.hasRole(user, RoleKey.CLINICAL_DIRECTOR) && !this.hasRole(user, RoleKey.SUPERADMIN)) {
      throw new ForbiddenException("No autorizado para crear pacientes");
    }

    const inviteToken = crypto.randomBytes(16).toString("hex");
    const inviteExpiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);
    const tempPassword = await bcrypt.hash(crypto.randomBytes(8).toString("hex"), 10);

    const role = await this.prisma.role.findUnique({ where: { key: RoleKey.PATIENT } });
    if (!role) {
      throw new NotFoundException("Rol paciente no configurado");
    }

    const created = await this.prisma.user.create({
      data: {
        clinicId: user.clinicId,
        email: data.email,
        passwordHash: tempPassword,
        inviteToken,
        inviteExpiresAt,
        roles: { create: [{ roleId: role.id }] },
        patient: {
          create: {
            clinicId: user.clinicId,
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            birthDate: data.birthDate ? new Date(data.birthDate) : undefined
          }
        }
      },
      include: { patient: true }
    });

    if (data.providerId) {
      const provider = await this.prisma.provider.findUnique({ where: { id: data.providerId } });
      if (!provider || provider.clinicId !== user.clinicId) {
        throw new NotFoundException("Proveedor no encontrado");
      }
      await this.prisma.patientProviderAssignment.create({
        data: {
          patientId: created.patient!.id,
          providerId: data.providerId
        }
      });
    }

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "CREATE",
      resourceType: "Patient",
      resourceId: created.patient!.id,
      metadata: { inviteToken }
    });

    return {
      patient: created.patient,
      inviteToken
    };
  }

  async listPainEvents(user: RequestUser, patientId: string) {
    await this.assertPatientAccess(user, patientId, true);

    const events = await this.prisma.painEvent.findMany({
      where: { patientId },
      orderBy: { occurredAt: "desc" },
      take: 200
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "READ",
      resourceType: "PainEventList",
      resourceId: patientId
    });

    return events;
  }

  async createPainEvent(user: RequestUser, patientId: string, data: {
    occurredAt: string;
    location: string;
    intensity: number;
    trigger?: string;
    duration?: string;
    note?: string;
  }) {
    await this.assertPatientAccess(user, patientId, true);

    const event = await this.prisma.painEvent.create({
      data: {
        patientId,
        createdById: user.id,
        occurredAt: new Date(data.occurredAt),
        location: data.location,
        intensity: data.intensity,
        trigger: data.trigger as any,
        duration: data.duration as any,
        note: data.note
      }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "CREATE",
      resourceType: "PainEvent",
      resourceId: event.id
    });

    return event;
  }

  async assertPatientAccess(user: RequestUser, patientId: string, requireClinicalAccess = false) {
    const patient = await this.prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) {
      throw new NotFoundException("Paciente no encontrado");
    }
    if (patient.clinicId !== user.clinicId && !this.hasRole(user, RoleKey.SUPERADMIN)) {
      throw new ForbiddenException("No autorizado");
    }

    if (this.hasRole(user, RoleKey.SUPERADMIN) || this.hasRole(user, RoleKey.CLINICAL_DIRECTOR)) {
      return;
    }

    if (this.hasRole(user, RoleKey.RECEPTION)) {
      if (requireClinicalAccess) {
        throw new ForbiddenException("Recepción no tiene acceso clínico");
      }
      return;
    }

    if (this.hasRole(user, RoleKey.PATIENT)) {
      if (patient.userId !== user.id) {
        throw new ForbiddenException("No autorizado");
      }
      return;
    }

    if (this.hasRole(user, RoleKey.PHYSIOTHERAPIST) || this.hasRole(user, RoleKey.PHYSIATRIST)) {
      const assignment = await this.prisma.patientProviderAssignment.findFirst({
        where: {
          patientId,
          provider: { userId: user.id }
        }
      });

      if (!assignment) {
        throw new ForbiddenException("No asignado a este paciente");
      }
      return;
    }

    throw new ForbiddenException("No autorizado");
  }
}
