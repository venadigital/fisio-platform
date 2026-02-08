import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { PlansService } from "./plans.service";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser } from "../common/types";
import { CreateExercisePlanDto } from "./dto/create-exercise-plan.dto";
import { CreateExerciseCompletionDto } from "./dto/create-exercise-completion.dto";

@Controller("patients/:id")
@UseGuards(AuthGuard, RolesGuard)
export class PlansController {
  constructor(private plansService: PlansService) {}

  @Get("exercise-plans")
  async listPlans(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.plansService.listPlans(user, id);
  }

  @Post("exercise-plans")
  async createPlan(
    @CurrentUser() user: RequestUser,
    @Param("id") id: string,
    @Body() body: CreateExercisePlanDto
  ) {
    return this.plansService.createPlan(user, id, body);
  }

  @Post("exercise-completions")
  async createCompletion(
    @CurrentUser() user: RequestUser,
    @Param("id") id: string,
    @Body() body: CreateExerciseCompletionDto
  ) {
    return this.plansService.createCompletion(user, id, body);
  }
}
