export type LanguageLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type LearningGoal =
  | "daily_conversation"
  | "business_english"
  | "travel"
  | "academic"
  | "job_interview";

export type NativeLanguage = "pt-BR" | "pt-PT" | "es" | "fr" | "de" | "other";

export interface UserProfile {
  id: string;
  telegramId?: string;
  email?: string;
  name: string;
  nativeLanguage: NativeLanguage;
  currentLevel: LanguageLevel;
  learningGoals: LearningGoal[];
  dailyGoalMinutes: number;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserDto {
  name: string;
  email?: string;
  telegramId?: string;
  nativeLanguage: NativeLanguage;
  currentLevel: LanguageLevel;
  learningGoals: LearningGoal[];
  dailyGoalMinutes?: number;
  timezone?: string;
}
