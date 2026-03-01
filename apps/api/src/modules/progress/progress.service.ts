import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { GamificationService, StreakService, checkNewAchievements } from "@speakly/lesson-engine";

@Injectable()
export class ProgressService {
  private gamification = new GamificationService();
  private streak = new StreakService();

  constructor(private prisma: PrismaService) {}

  async getProgress(userId: string) {
    const progress = await this.prisma.userProgress.findUnique({
      where: { userId },
    });

    if (!progress) return null;

    const xpInfo = this.gamification.getXpForNextLevel(progress.totalXp);

    return { ...progress, xpProgress: xpInfo };
  }

  async getDashboard(userId: string) {
    const [progress, last7Days, recentAchievements] = await Promise.all([
      this.prisma.userProgress.findUnique({ where: { userId } }),
      this.prisma.dailyProgress.findMany({
        where: {
          userId,
          date: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
              .toISOString()
              .split("T")[0],
          },
        },
        orderBy: { date: "asc" },
      }),
      this.prisma.userAchievement.findMany({
        where: { userId },
        include: { achievement: true },
        orderBy: { unlockedAt: "desc" },
        take: 5,
      }),
    ]);

    return {
      progress,
      weeklyActivity: last7Days,
      recentAchievements,
      xpProgress: progress
        ? this.gamification.getXpForNextLevel(progress.totalXp)
        : null,
      streakAtRisk: progress?.lastActiveDate
        ? this.streak.isStreakAtRisk(progress.lastActiveDate)
        : false,
    };
  }

  async getLeaderboard(limit = 10) {
    const leaders = await this.prisma.userProgress.findMany({
      orderBy: { totalXp: "desc" },
      take: limit,
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    return leaders.map((entry, idx) => ({
      rank: idx + 1,
      userId: entry.userId,
      userName: entry.user.name,
      avatarUrl: entry.user.avatarUrl,
      xp: entry.totalXp,
      streak: entry.currentStreak,
      level: entry.currentLevel,
    }));
  }

  async recordActivity(userId: string) {
    const progress = await this.prisma.userProgress.findUnique({
      where: { userId },
    });

    if (!progress) return;

    const streakResult = this.streak.processActivity(
      progress.lastActiveDate,
      progress.currentStreak,
      progress.longestStreak
    );

    const today = new Date().toISOString().split("T")[0];

    await this.prisma.$transaction([
      this.prisma.userProgress.update({
        where: { userId },
        data: {
          currentStreak: streakResult.currentStreak,
          longestStreak: streakResult.longestStreak,
          lastActiveDate: new Date(),
        },
      }),
      this.prisma.dailyProgress.upsert({
        where: { userId_date: { userId, date: today } },
        create: { userId, date: today },
        update: {},
      }),
    ]);

    return streakResult;
  }

  async checkAndAwardAchievements(userId: string) {
    const [progress, existingAchievements] = await Promise.all([
      this.prisma.userProgress.findUnique({ where: { userId } }),
      this.prisma.userAchievement.findMany({
        where: { userId },
        select: { achievementId: true },
      }),
    ]);

    if (!progress) return [];

    const existingIds = existingAchievements.map((a) => a.achievementId);
    const newAchievements = checkNewAchievements(existingIds, {
      currentStreak: progress.currentStreak,
      totalXp: progress.totalXp,
      lessonsCompleted: progress.lessonsCompleted,
      wordsLearned: progress.wordsLearned,
      conversations: progress.conversationCount,
    });

    if (newAchievements.length === 0) return [];

    await this.prisma.$transaction(
      newAchievements.map((a) =>
        this.prisma.userAchievement.create({
          data: { userId, achievementId: a.id },
        })
      )
    );

    return newAchievements;
  }
}
