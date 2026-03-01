export const APP_NAME = "Speakly";
export const APP_TAGLINE = "Learn English. Speak with confidence.";

export const SUPPORTED_LANGUAGES = {
  "pt-BR": "Português (Brasil)",
  "pt-PT": "Português (Portugal)",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  other: "Other",
} as const;

export const LEVEL_LABELS = {
  A1: "Beginner",
  A2: "Elementary",
  B1: "Intermediate",
  B2: "Upper Intermediate",
  C1: "Advanced",
  C2: "Proficient",
} as const;

export const DAILY_GOAL_OPTIONS = [5, 10, 15, 20, 30] as const;

export const MAX_CONVERSATION_HISTORY = 20;

export const STREAK_FREEZE_COST_XP = 100;

export const API_ROUTES = {
  AUTH: "/auth",
  USERS: "/users",
  LESSONS: "/lessons",
  CONVERSATIONS: "/conversations",
  PROGRESS: "/progress",
  ACHIEVEMENTS: "/achievements",
  LEADERBOARD: "/leaderboard",
  VOCABULARY: "/vocabulary",
  TELEGRAM: "/telegram",
} as const;
