import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { SessionsService } from "./sessions.service";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser } from "../common/types";
import { CreateSessionDto } from "./dto/create-session.dto";

@Controller("patients/:id/sessions")
@UseGuards(AuthGuard, RolesGuard)
export class SessionsController {
  constructor(private sessionsService: SessionsService) {}

  @Get()
  async list(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.sessionsService.list(user, id);
  }

  @Post()
  async create(
    @CurrentUser() user: RequestUser,
    @Param("id") id: string,
    @Body() body: CreateSessionDto
  ) {
    return this.sessionsService.create(user, id, body);
  }
}
