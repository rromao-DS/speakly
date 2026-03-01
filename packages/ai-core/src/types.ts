import { LanguageLevel, LearningGoal, NativeLanguage } from "@speakly/shared";

export interface ConversationContext {
  userId: string;
  userName: string;
  nativeLanguage: NativeLanguage;
  currentLevel: LanguageLevel;
  learningGoals: LearningGoal[];
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>;
  topic?: string;
}

export interface LessonGenerationInput {
  level: LanguageLevel;
  category: string;
  goals: LearningGoal[];
  focusArea?: string;
}

export interface CorrectionResult {
  hasErrors: boolean;
  correctedText: string;
  corrections: Array<{
    original: string;
    corrected: string;
    explanation: string;
    category: string;
  }>;
  encouragement: string;
  xpBonus: number;
}

export interface TranslationResult {
  original: string;
  translated: string;
  pronunciation?: string;
  alternatives?: string[];
  usageExamples?: string[];
}

export interface PronunciationFeedback {
  transcription: string;
  accuracy: number; // 0-100
  feedback: string;
  problematicSounds?: string[];
  suggestions: string[];
}

export interface ConversationResponse {
  reply: string;
  correction?: CorrectionResult;
  translation?: string;
  vocabularyHighlights?: Array<{ word: string; meaning: string }>;
  xpEarned: number;
}
