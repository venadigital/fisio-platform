import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ConsentsService } from "./consents.service";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser } from "../common/types";
import { CreateConsentDto } from "./dto/create-consent.dto";

@Controller("consents")
@UseGuards(AuthGuard, RolesGuard)
export class ConsentsController {
  constructor(private consentsService: ConsentsService) {}

  @Post()
  async create(@CurrentUser() user: RequestUser, @Body() body: CreateConsentDto) {
    return this.consentsService.create(user, body.patientId, body.version);
  }
}
