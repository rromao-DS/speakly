import { LanguageLevel } from "./user";

export interface UserProgress {
  userId: string;
  totalXp: number;
  currentLevel: LanguageLevel;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: Date;
  lessonsCompleted: number;
  exercisesCompleted: number;
  minutesPracticed: number;
  wordsLearned: number;
  fluencyScore: number; // 0-100
}

export interface DailyProgress {
  userId: string;
  date: string; // YYYY-MM-DD
  xpEarned: number;
  minutesPracticed: number;
  lessonsCompleted: number;
  exercisesCompleted: number;
  goalReached: boolean;
}

export interface LessonCompletion {
  id: string;
  userId: string;
  lessonId: string;
  score: number;
  xpEarned: number;
  completedAt: Date;
  timeSpentSeconds: number;
}

export interface SkillScore {
  skill: "grammar" | "vocabulary" | "pronunciation" | "listening" | "speaking";
  score: number; // 0-100
  lastAssessedAt: Date;
}

export interface WeeklyReport {
  userId: string;
  weekStart: Date;
  weekEnd: Date;
  totalXp: number;
  minutesPracticed: number;
  lessonsCompleted: number;
  streakDays: number;
  skillScores: SkillScore[];
  topVocabulary: string[];
  nextRecommendations: string[];
}
