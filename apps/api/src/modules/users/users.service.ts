import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { IsEnum, IsArray, IsInt, IsOptional, IsString, Min, Max } from "class-validator";

export class UpdateProfileDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsEnum(["A1","A2","B1","B2","C1","C2"]) currentLevel?: string;
  @IsOptional() @IsArray() learningGoals?: string[];
  @IsOptional() @IsInt() @Min(5) @Max(60) dailyGoalMinutes?: number;
  @IsOptional() @IsString() timezone?: string;
  @IsOptional() @IsString() avatarUrl?: string;
}

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        telegramId: true,
        name: true,
        nativeLanguage: true,
        currentLevel: true,
        learningGoals: true,
        dailyGoalMinutes: true,
        timezone: true,
        avatarUrl: true,
        createdAt: true,
        progress: {
          select: {
            totalXp: true,
            currentStreak: true,
            longestStreak: true,
            lessonsCompleted: true,
            wordsLearned: true,
            conversationCount: true,
          },
        },
      },
    });

    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: dto,
      select: {
        id: true,
        name: true,
        currentLevel: true,
        learningGoals: true,
        dailyGoalMinutes: true,
        timezone: true,
        avatarUrl: true,
      },
    });
  }

  async getAchievements(userId: string) {
    return this.prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
      orderBy: { unlockedAt: "desc" },
    });
  }

  async getVocabulary(userId: string, page = 1, limit = 20) {
    const [cards, total] = await this.prisma.$transaction([
      this.prisma.userVocabulary.findMany({
        where: { userId },
        include: { card: true },
        orderBy: { addedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.userVocabulary.count({ where: { userId } }),
    ]);

    return { cards, total, page, limit };
  }
}
