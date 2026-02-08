import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RequestUser } from "../common/types";
import { RoleKey } from "@fisio/shared";

@Injectable()
export class ProvidersService {
  constructor(private prisma: PrismaService) {}

  async getMe(user: RequestUser) {
    const isProvider = user.roles.some((role) => [RoleKey.PHYSIOTHERAPIST, RoleKey.PHYSIATRIST].includes(role));
    if (!isProvider) {
      throw new ForbiddenException("No autorizado");
    }

    const provider = await this.prisma.provider.findFirst({
      where: { userId: user.id }
    });

    if (!provider) {
      throw new NotFoundException("Proveedor no encontrado");
    }

    if (provider.clinicId !== user.clinicId) {
      throw new ForbiddenException("No autorizado");
    }

    return provider;
  }

  async getPatients(user: RequestUser, providerId: string) {
    const isProvider = user.roles.some((role) => [RoleKey.PHYSIOTHERAPIST, RoleKey.PHYSIATRIST].includes(role));
    const isAdmin = user.roles.some((role) => [RoleKey.CLINICAL_DIRECTOR, RoleKey.SUPERADMIN].includes(role));

    if (!isProvider && !isAdmin) {
      throw new ForbiddenException("No autorizado");
    }

    const provider = await this.prisma.provider.findUnique({
      where: { id: providerId },
      include: { user: true }
    });

    if (!provider) {
      throw new NotFoundException("Proveedor no encontrado");
    }

    if (provider.clinicId !== user.clinicId && !isAdmin) {
      throw new ForbiddenException("No autorizado");
    }

    if (isProvider && provider.userId !== user.id) {
      throw new ForbiddenException("No autorizado");
    }

    const assignments = await this.prisma.patientProviderAssignment.findMany({
      where: { providerId },
      include: { patient: true }
    });

    const patients = await Promise.all(
      assignments.map(async (assignment) => {
        const patient = assignment.patient;
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        const seventyTwoHoursAgo = new Date(now.getTime() - 72 * 60 * 60 * 1000);

        const painEvents = await this.prisma.painEvent.findMany({
          where: {
            patientId: patient.id,
            occurredAt: { gte: fourteenDaysAgo }
          },
          orderBy: { occurredAt: "desc" }
        });

        const pain7 = painEvents.filter((event) => event.occurredAt >= sevenDaysAgo);
        const pain14 = painEvents;
        const avg = (events: typeof painEvents) =>
          events.length === 0 ? 0 : Math.round(events.reduce((sum, e) => sum + e.intensity, 0) / events.length);

        const peaks72 = painEvents.filter((event) => event.occurredAt >= seventyTwoHoursAgo && event.intensity >= 8).length;

        const activePlan = await this.prisma.exercisePlan.findFirst({
          where: { patientId: patient.id, status: "ACTIVE" },
          include: { items: true },
          orderBy: { createdAt: "desc" }
        });

        const completions7 = await this.prisma.exerciseCompletion.count({
          where: {
            patientId: patient.id,
            completedAt: { gte: sevenDaysAgo }
          }
        });

        const planItemCount = activePlan?.items.length ?? 0;
        const adherence7 = planItemCount === 0 ? 0 : Math.min(100, Math.round((completions7 / planItemCount) * 100));

        return {
          id: patient.id,
          firstName: patient.firstName,
          lastName: patient.lastName,
          metrics: {
            painAvg7: avg(pain7),
            painAvg14: avg(pain14),
            peaks72,
            adherence7
          }
        };
      })
    );

    return patients;
  }
}
