import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { RequestUser } from "../common/types";
import { PatientsService } from "../patients/patients.service";
import { RoleKey } from "@fisio/shared";

@Injectable()
export class PlansService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private patientsService: PatientsService
  ) {}

  async listPlans(user: RequestUser, patientId: string) {
    await this.patientsService.assertPatientAccess(user, patientId, true);
    const plans = await this.prisma.exercisePlan.findMany({
      where: { patientId },
      include: { items: true },
      orderBy: { createdAt: "desc" }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "READ",
      resourceType: "ExercisePlanList",
      resourceId: patientId
    });

    return plans;
  }

  async createPlan(user: RequestUser, patientId: string, data: {
    title: string;
    goal?: string;
    startDate: string;
    endDate?: string;
    items: { exerciseId: string; dose: Record<string, unknown>; dayOfWeek?: number }[];
  }) {
    if (!user.roles.some((role) => [RoleKey.PHYSIOTHERAPIST, RoleKey.PHYSIATRIST].includes(role))) {
      throw new ForbiddenException("Solo profesionales pueden prescribir planes");
    }

    await this.patientsService.assertPatientAccess(user, patientId, true);

    const provider = await this.prisma.provider.findFirst({
      where: { userId: user.id }
    });

    if (!provider) {
      throw new NotFoundException("Proveedor no encontrado");
    }

    const exercises = await this.prisma.exercise.findMany({
      where: { id: { in: data.items.map((item) => item.exerciseId) }, clinicId: user.clinicId }
    });

    const exerciseMap = new Map(exercises.map((exercise) => [exercise.id, exercise]));

    const plan = await this.prisma.exercisePlan.create({
      data: {
        clinicId: user.clinicId,
        patientId,
        providerId: provider.id,
        title: data.title,
        goal: data.goal,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        items: {
          create: data.items.map((item) => {
            const exercise = exerciseMap.get(item.exerciseId);
            if (!exercise) {
              throw new NotFoundException(`Ejercicio no encontrado: ${item.exerciseId}`);
            }
            return {
              exerciseId: exercise.id,
              dose: item.dose,
              dayOfWeek: item.dayOfWeek,
              snapshotName: exercise.name,
              snapshotVideoUrl: exercise.videoUrl,
              snapshotKeyPoints: exercise.keyPoints,
              snapshotCommonErrors: exercise.commonErrors
            };
          })
        }
      },
      include: { items: true }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "CREATE",
      resourceType: "ExercisePlan",
      resourceId: plan.id
    });

    return plan;
  }

  async createCompletion(user: RequestUser, patientId: string, data: {
    planItemId: string;
    completedAt: string;
    difficulty: number;
    painDuring: boolean;
    painIntensity?: number;
  }) {
    await this.patientsService.assertPatientAccess(user, patientId, true);

    if (data.painDuring && data.painIntensity === undefined) {
      throw new BadRequestException("Debe indicar intensidad si hubo dolor");
    }

    const planItem = await this.prisma.exercisePlanItem.findUnique({
      where: { id: data.planItemId },
      include: { plan: true }
    });

    if (!planItem || planItem.plan.patientId !== patientId) {
      throw new NotFoundException("Ejercicio no encontrado para este paciente");
    }

    const completion = await this.prisma.exerciseCompletion.create({
      data: {
        patientId,
        planItemId: data.planItemId,
        completedAt: new Date(data.completedAt),
        difficulty: data.difficulty,
        painDuring: data.painDuring,
        painIntensity: data.painIntensity
      }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "CREATE",
      resourceType: "ExerciseCompletion",
      resourceId: completion.id
    });

    return completion;
  }
}
