import { Controller, Get, Query, ParseIntPipe, DefaultValuePipe } from "@nestjs/common";
import { ProgressService } from "./progress.service";
import { CurrentUser, JwtPayload } from "../../common/decorators/current-user.decorator";
import { Public } from "../../common/decorators/public.decorator";

@Controller("progress")
export class ProgressController {
  constructor(private progressService: ProgressService) {}

  @Get("me")
  getMyProgress(@CurrentUser() user: JwtPayload) {
    return this.progressService.getProgress(user.sub);
  }

  @Get("dashboard")
  getDashboard(@CurrentUser() user: JwtPayload) {
    return this.progressService.getDashboard(user.sub);
  }

  @Public()
  @Get("leaderboard")
  getLeaderboard(
    @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number
  ) {
    return this.progressService.getLeaderboard(limit);
  }
}
