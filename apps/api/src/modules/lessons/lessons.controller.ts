import { Controller, Get, Post, Param, Body } from "@nestjs/common";
import { LessonsService } from "./lessons.service";
import { CurrentUser, JwtPayload } from "../../common/decorators/current-user.decorator";
import { IsInt, IsNumber, Min, Max } from "class-validator";

class CompleteLessonDto {
  @IsNumber()
  @Min(0)
  @Max(100)
  score!: number;

  @IsInt()
  @Min(1)
  timeSpentSeconds!: number;
}

@Controller("lessons")
export class LessonsController {
  constructor(private lessonsService: LessonsService) {}

  @Get()
  getLessons(@CurrentUser() user: JwtPayload) {
    return this.lessonsService.getLessonsForUser(user.sub);
  }

  @Get(":id")
  getLesson(@CurrentUser() user: JwtPayload, @Param("id") id: string) {
    return this.lessonsService.getLesson(user.sub, id);
  }

  @Post(":id/complete")
  completeLesson(
    @CurrentUser() user: JwtPayload,
    @Param("id") id: string,
    @Body() dto: CompleteLessonDto
  ) {
    return this.lessonsService.completeLesson(
      user.sub,
      id,
      dto.score,
      dto.timeSpentSeconds
    );
  }
}
