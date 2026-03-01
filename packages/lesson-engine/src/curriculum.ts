import { LanguageLevel, LearningGoal, LessonCategory } from "@speakly/shared";

export interface CurriculumPath {
  level: LanguageLevel;
  modules: CurriculumModule[];
}

export interface CurriculumModule {
  id: string;
  title: string;
  description: string;
  category: LessonCategory;
  goals: LearningGoal[];
  lessonCount: number;
  order: number;
}

export const CURRICULUM: CurriculumPath[] = [
  {
    level: "A1",
    modules: [
      {
        id: "a1-greetings",
        title: "Greetings & Introductions",
        description: "Learn to say hello, introduce yourself, and basic social phrases",
        category: "vocabulary",
        goals: ["daily_conversation"],
        lessonCount: 5,
        order: 1,
      },
      {
        id: "a1-numbers",
        title: "Numbers & Time",
        description: "Count, tell time, and talk about dates",
        category: "vocabulary",
        goals: ["daily_conversation", "travel"],
        lessonCount: 4,
        order: 2,
      },
      {
        id: "a1-present-simple",
        title: "Present Simple",
        description: "Talk about habits, routines, and facts",
        category: "grammar",
        goals: ["daily_conversation"],
        lessonCount: 6,
        order: 3,
      },
    ],
  },
  {
    level: "A2",
    modules: [
      {
        id: "a2-daily-life",
        title: "Daily Life & Routines",
        description: "Describe your daily activities and schedule",
        category: "vocabulary",
        goals: ["daily_conversation"],
        lessonCount: 5,
        order: 1,
      },
      {
        id: "a2-past-simple",
        title: "Past Simple",
        description: "Talk about past events and experiences",
        category: "grammar",
        goals: ["daily_conversation"],
        lessonCount: 6,
        order: 2,
      },
      {
        id: "a2-shopping-travel",
        title: "Shopping & Travel",
        description: "Navigate stores, airports, and hotels confidently",
        category: "vocabulary",
        goals: ["travel", "daily_conversation"],
        lessonCount: 5,
        order: 3,
      },
    ],
  },
  {
    level: "B1",
    modules: [
      {
        id: "b1-opinions",
        title: "Expressing Opinions",
        description: "Agree, disagree, and discuss topics clearly",
        category: "speaking",
        goals: ["daily_conversation", "business_english"],
        lessonCount: 5,
        order: 1,
      },
      {
        id: "b1-business-basics",
        title: "Business English Basics",
        description: "Emails, meetings, and professional introductions",
        category: "business",
        goals: ["business_english", "job_interview"],
        lessonCount: 8,
        order: 2,
      },
      {
        id: "b1-phrasal-verbs",
        title: "Essential Phrasal Verbs",
        description: "Master the most common phrasal verbs in English",
        category: "phrasal_verbs",
        goals: ["daily_conversation", "business_english"],
        lessonCount: 6,
        order: 3,
      },
    ],
  },
  {
    level: "B2",
    modules: [
      {
        id: "b2-job-interview",
        title: "Job Interviews",
        description: "Prepare for interviews, answer common questions confidently",
        category: "business",
        goals: ["job_interview", "business_english"],
        lessonCount: 8,
        order: 1,
      },
      {
        id: "b2-presentations",
        title: "Presentations & Public Speaking",
        description: "Structure and deliver effective presentations",
        category: "business",
        goals: ["business_english"],
        lessonCount: 6,
        order: 2,
      },
      {
        id: "b2-idioms",
        title: "Business Idioms",
        description: "Understand and use common English idioms in professional contexts",
        category: "idioms",
        goals: ["business_english", "daily_conversation"],
        lessonCount: 7,
        order: 3,
      },
    ],
  },
  {
    level: "C1",
    modules: [
      {
        id: "c1-advanced-writing",
        title: "Advanced Professional Writing",
        description: "Write reports, proposals, and complex business documents",
        category: "business",
        goals: ["business_english", "academic"],
        lessonCount: 8,
        order: 1,
      },
      {
        id: "c1-negotiation",
        title: "Negotiation & Persuasion",
        description: "Negotiate deals and persuade stakeholders",
        category: "business",
        goals: ["business_english"],
        lessonCount: 6,
        order: 2,
      },
    ],
  },
];

export function getPathForUser(
  level: LanguageLevel,
  goals: LearningGoal[]
): CurriculumModule[] {
  const path = CURRICULUM.find((p) => p.level === level);
  if (!path) return [];

  const filtered = path.modules.filter((m) =>
    m.goals.some((g) => goals.includes(g))
  );

  return filtered.length > 0 ? filtered : path.modules;
}

export function getRecommendedNext(
  currentLevel: LanguageLevel,
  completedModuleIds: string[],
  goals: LearningGoal[]
): CurriculumModule | null {
  const modules = getPathForUser(currentLevel, goals);
  return modules.find((m) => !completedModuleIds.includes(m.id)) ?? null;
}
