import { ForbiddenException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { RequestUser } from "../common/types";
import { RoleKey } from "@fisio/shared";

@Injectable()
export class ExercisesService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async list(user: RequestUser) {
    return this.prisma.exercise.findMany({
      where: { clinicId: user.clinicId },
      orderBy: { name: "asc" }
    });
  }

  async create(user: RequestUser, data: {
    name: string;
    description?: string;
    videoUrl: string;
    keyPoints: string;
    commonErrors: string;
    tags: string[];
  }) {
    if (!user.roles.some((role) => [RoleKey.PHYSIOTHERAPIST, RoleKey.PHYSIATRIST, RoleKey.CLINICAL_DIRECTOR, RoleKey.SUPERADMIN].includes(role))) {
      throw new ForbiddenException("No autorizado para crear ejercicios");
    }

    const exercise = await this.prisma.exercise.create({
      data: {
        clinicId: user.clinicId,
        name: data.name,
        description: data.description,
        videoUrl: data.videoUrl,
        keyPoints: data.keyPoints,
        commonErrors: data.commonErrors,
        tags: data.tags
      }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "CREATE",
      resourceType: "Exercise",
      resourceId: exercise.id
    });

    return exercise;
  }
}
