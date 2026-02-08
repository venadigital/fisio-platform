import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ProvidersService } from "./providers.service";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser } from "../common/types";

@Controller("providers")
@UseGuards(AuthGuard, RolesGuard)
export class ProvidersController {
  constructor(private providersService: ProvidersService) {}

  @Get("me")
  async getMe(@CurrentUser() user: RequestUser) {
    return this.providersService.getMe(user);
  }

  @Get(":id/patients")
  async listPatients(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.providersService.getPatients(user, id);
  }
}
