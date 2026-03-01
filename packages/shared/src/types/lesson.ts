import { LanguageLevel, LearningGoal } from "./user";

export type LessonCategory =
  | "vocabulary"
  | "grammar"
  | "pronunciation"
  | "listening"
  | "speaking"
  | "business"
  | "idioms"
  | "phrasal_verbs";

export type ExerciseType =
  | "multiple_choice"
  | "fill_in_blank"
  | "translation"
  | "free_speaking"
  | "pronunciation"
  | "dialogue";

export interface Exercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  promptAudio?: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  xpReward: number;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  category: LessonCategory;
  level: LanguageLevel;
  goals: LearningGoal[];
  exercises: Exercise[];
  estimatedMinutes: number;
  xpReward: number;
  order: number;
  isPublished: boolean;
}

export interface LessonModule {
  id: string;
  title: string;
  description: string;
  level: LanguageLevel;
  lessons: Lesson[];
  order: number;
}

export interface VocabularyCard {
  id: string;
  word: string;
  translation: string;
  pronunciation: string;
  exampleSentence: string;
  exampleTranslation: string;
  category: string;
  level: LanguageLevel;
}
