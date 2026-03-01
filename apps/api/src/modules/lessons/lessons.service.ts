import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { ClaudeClient } from "@speakly/ai-core";
import { buildLessonGenerationPrompt } from "@speakly/ai-core";
import { getPathForUser } from "@speakly/lesson-engine";
import { LanguageLevel, LearningGoal } from "@speakly/shared";

@Injectable()
export class LessonsService {
  constructor(
    private prisma: PrismaService,
    private claude: ClaudeClient
  ) {}

  async getLessonsForUser(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { lessonCompletions: { select: { lessonId: true } } },
    });

    const completedIds = user.lessonCompletions.map((c) => c.lessonId);

    const modules = getPathForUser(
      user.currentLevel as LanguageLevel,
      user.learningGoals as LearningGoal[]
    );

    const lessons = await this.prisma.lesson.findMany({
      where: {
        level: user.currentLevel,
        isPublished: true,
      },
      orderBy: { order: "asc" },
    });

    return {
      modules,
      lessons: lessons.map((l) => ({
        ...l,
        completed: completedIds.includes(l.id),
      })),
    };
  }

  async getLesson(userId: string, lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { exercises: { orderBy: { order: "asc" } } },
    });

    if (!lesson) throw new NotFoundException("Lesson not found");

    const completion = await this.prisma.lessonCompletion.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });

    return { ...lesson, completion };
  }

  async completeLesson(
    userId: string,
    lessonId: string,
    score: number,
    timeSpentSeconds: number
  ) {
    const lesson = await this.prisma.lesson.findUniqueOrThrow({
      where: { id: lessonId },
    });

    const xpEarned = Math.round(lesson.xpReward * (score / 100));

    const [completion] = await this.prisma.$transaction([
      this.prisma.lessonCompletion.upsert({
        where: { userId_lessonId: { userId, lessonId } },
        create: { userId, lessonId, score, xpEarned, timeSpentSeconds },
        update: { score, xpEarned, timeSpentSeconds },
      }),
      this.prisma.userProgress.update({
        where: { userId },
        data: {
          totalXp: { increment: xpEarned },
          lessonsCompleted: { increment: 1 },
        },
      }),
      this.prisma.xpEvent.create({
        data: { userId, amount: xpEarned, source: "lesson" },
      }),
    ]);

    return { completion, xpEarned };
  }

  async generateLesson(
    level: LanguageLevel,
    category: string,
    goals: LearningGoal[],
    focusArea?: string
  ) {
    const prompt = buildLessonGenerationPrompt({ level, category, goals, focusArea });

    const response = await this.claude["client"].messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    });

    const raw =
      response.content[0].type === "text" ? response.content[0].text : "{}";
    const match = raw.match(/\{[\s\S]*\}/);

    return JSON.parse(match ? match[0] : "{}");
  }
}
