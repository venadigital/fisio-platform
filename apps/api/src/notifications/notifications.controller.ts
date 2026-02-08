import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser } from "../common/types";
import { CreateNotificationEventDto } from "./dto/create-notification-event.dto";

@Controller("notification-events")
@UseGuards(AuthGuard, RolesGuard)
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Post()
  async create(@CurrentUser() user: RequestUser, @Body() body: CreateNotificationEventDto) {
    return this.notificationsService.createEvent(user, body);
  }
}
