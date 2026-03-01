import {
  LEVELS,
  XP_REWARDS,
  XpEvent,
  LanguageLevel,
  UserProgress,
} from "@speakly/shared";

export interface LevelUpResult {
  leveledUp: boolean;
  previousLevel: LanguageLevel;
  newLevel: LanguageLevel;
  newTotalXp: number;
}

export class GamificationService {
  calculateLevel(totalXp: number): LanguageLevel {
    const sorted = [...LEVELS].sort((a, b) => b.minXp - a.minXp);
    for (const entry of sorted) {
      if (totalXp >= entry.minXp) {
        return entry.level;
      }
    }
    return "A1";
  }

  getXpForNextLevel(currentXp: number): {
    current: number;
    required: number;
    percentage: number;
    nextLevel: string | null;
  } {
    const currentLevel = this.calculateLevel(currentXp);
    const idx = LEVELS.findIndex((l) => l.level === currentLevel);
    const next = LEVELS[idx + 1];

    if (!next) {
      return { current: currentXp, required: 0, percentage: 100, nextLevel: null };
    }

    const current = LEVELS[idx];
    const progress = currentXp - current.minXp;
    const required = next.minXp - current.minXp;

    return {
      current: progress,
      required,
      percentage: Math.round((progress / required) * 100),
      nextLevel: next.level,
    };
  }

  applyXpEvent(userProgress: UserProgress, event: XpEvent): LevelUpResult {
    const previousLevel = userProgress.currentLevel;
    const newTotalXp = userProgress.totalXp + event.amount;
    const newLevel = this.calculateLevel(newTotalXp);

    return {
      leveledUp: newLevel !== previousLevel,
      previousLevel,
      newLevel,
      newTotalXp,
    };
  }

  calculateStreakBonus(streakDays: number): number {
    if (streakDays >= 100) return XP_REWARDS.STREAK_BONUS_100;
    if (streakDays >= 30) return XP_REWARDS.STREAK_BONUS_30;
    if (streakDays >= 7) return XP_REWARDS.STREAK_BONUS_7;
    return 0;
  }

  buildXpEvent(
    userId: string,
    source: XpEvent["source"],
    amount?: number
  ): XpEvent {
    const defaultAmounts: Record<XpEvent["source"], number> = {
      lesson: XP_REWARDS.LESSON_COMPLETE,
      exercise: XP_REWARDS.EXERCISE_CORRECT,
      conversation: XP_REWARDS.CONVERSATION_MESSAGE,
      streak_bonus: XP_REWARDS.STREAK_BONUS_7,
      achievement: 0,
      daily_goal: XP_REWARDS.DAILY_GOAL,
    };

    return {
      userId,
      amount: amount ?? defaultAmounts[source],
      source,
      createdAt: new Date(),
    };
  }
}
