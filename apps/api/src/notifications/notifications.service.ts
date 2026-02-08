import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { RequestUser } from "../common/types";

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async createEvent(user: RequestUser, data: {
    userId?: string;
    eventType: string;
    payload: Record<string, unknown>;
    scheduledAt?: string;
  }) {
    const event = await this.prisma.notificationOutbox.create({
      data: {
        userId: data.userId,
        eventType: data.eventType,
        payload: data.payload,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined
      }
    });

    await this.audit.log({
      clinicId: user.clinicId,
      actorUserId: user.id,
      action: "CREATE",
      resourceType: "NotificationOutbox",
      resourceId: event.id
    });

    return event;
  }
}
