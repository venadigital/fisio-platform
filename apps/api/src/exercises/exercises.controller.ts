import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ExercisesService } from "./exercises.service";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser } from "../common/types";
import { CreateExerciseDto } from "./dto/create-exercise.dto";

@Controller("exercises")
@UseGuards(AuthGuard, RolesGuard)
export class ExercisesController {
  constructor(private exercisesService: ExercisesService) {}

  @Get()
  async list(@CurrentUser() user: RequestUser) {
    return this.exercisesService.list(user);
  }

  @Post()
  async create(@CurrentUser() user: RequestUser, @Body() body: CreateExerciseDto) {
    return this.exercisesService.create(user, body);
  }
}
