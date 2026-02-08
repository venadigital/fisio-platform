import { Controller, Get, UseGuards } from "@nestjs/common";
import { AuditService } from "./audit.service";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { RoleKey } from "@fisio/shared";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser } from "../common/types";

@Controller("audit-logs")
@UseGuards(AuthGuard, RolesGuard)
export class AuditController {
  constructor(private auditService: AuditService) {}

  @Get()
  @Roles(RoleKey.CLINICAL_DIRECTOR, RoleKey.SUPERADMIN)
  async list(@CurrentUser() user: RequestUser) {
    return this.auditService.list(user.clinicId);
  }
}
