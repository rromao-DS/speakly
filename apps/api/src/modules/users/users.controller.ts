import { Controller, Get, Patch, Body, Query, ParseIntPipe, DefaultValuePipe } from "@nestjs/common";
import { UsersService, UpdateProfileDto } from "./users.service";
import { CurrentUser, JwtPayload } from "../../common/decorators/current-user.decorator";

@Controller("users")
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get("me")
  getProfile(@CurrentUser() user: JwtPayload) {
    return this.usersService.getProfile(user.sub);
  }

  @Patch("me")
  updateProfile(@CurrentUser() user: JwtPayload, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(user.sub, dto);
  }

  @Get("me/achievements")
  getAchievements(@CurrentUser() user: JwtPayload) {
    return this.usersService.getAchievements(user.sub);
  }

  @Get("me/vocabulary")
  getVocabulary(
    @CurrentUser() user: JwtPayload,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit: number
  ) {
    return this.usersService.getVocabulary(user.sub, page, limit);
  }
}
