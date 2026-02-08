import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(params: {
    clinicId: string;
    actorUserId: string;
    action: string;
    resourceType: string;
    resourceId: string;
    ip?: string;
    metadata?: Record<string, unknown>;
  }) {
    await this.prisma.auditLog.create({
      data: {
        clinicId: params.clinicId,
        actorUserId: params.actorUserId,
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        ip: params.ip,
        metadata: params.metadata ?? undefined
      }
    });
  }

  async list(clinicId: string) {
    return this.prisma.auditLog.findMany({
      where: { clinicId },
      orderBy: { createdAt: "desc" },
      take: 200
    });
  }
}
