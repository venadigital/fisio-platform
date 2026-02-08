import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { AppointmentsService } from "./appointments.service";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser } from "../common/types";
import { CreateAppointmentDto } from "./dto/create-appointment.dto";
import { UpdateAppointmentDto } from "./dto/update-appointment.dto";

@Controller("appointments")
@UseGuards(AuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(private appointmentsService: AppointmentsService) {}

  @Get()
  async list(@CurrentUser() user: RequestUser) {
    return this.appointmentsService.list(user);
  }

  @Post()
  async create(@CurrentUser() user: RequestUser, @Body() body: CreateAppointmentDto) {
    return this.appointmentsService.create(user, body);
  }

  @Patch(":id")
  async update(
    @CurrentUser() user: RequestUser,
    @Param("id") id: string,
    @Body() body: UpdateAppointmentDto
  ) {
    return this.appointmentsService.update(user, id, body);
  }
}
