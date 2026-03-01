export type AchievementCategory =
  | "streak"
  | "xp"
  | "lessons"
  | "vocabulary"
  | "conversation"
  | "pronunciation"
  | "business";

export interface Achievement {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: AchievementCategory;
  icon: string;
  xpReward: number;
  requirement: AchievementRequirement;
}

export interface AchievementRequirement {
  type:
    | "streak_days"
    | "total_xp"
    | "lessons_completed"
    | "words_learned"
    | "conversations"
    | "perfect_exercises";
  value: number;
}

export interface UserAchievement {
  userId: string;
  achievementId: string;
  unlockedAt: Date;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  xp: number;
  streak: number;
  level: string;
}

export interface XpEvent {
  userId: string;
  amount: number;
  source:
    | "lesson"
    | "exercise"
    | "conversation"
    | "streak_bonus"
    | "achievement"
    | "daily_goal";
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export const XP_REWARDS = {
  EXERCISE_CORRECT: 10,
  EXERCISE_PERFECT: 20,
  LESSON_COMPLETE: 50,
  LESSON_PERFECT: 100,
  DAILY_GOAL: 25,
  STREAK_BONUS_7: 50,
  STREAK_BONUS_30: 200,
  STREAK_BONUS_100: 500,
  CONVERSATION_MESSAGE: 5,
  VOICE_MESSAGE: 15,
} as const;

export const LEVELS = [
  { level: "A1", minXp: 0, label: "Beginner" },
  { level: "A2", minXp: 500, label: "Elementary" },
  { level: "B1", minXp: 1500, label: "Intermediate" },
  { level: "B2", minXp: 3500, label: "Upper Intermediate" },
  { level: "C1", minXp: 7000, label: "Advanced" },
  { level: "C2", minXp: 12000, label: "Proficient" },
] as const;
