import { Achievement } from "@speakly/shared";

export const ACHIEVEMENTS: Achievement[] = [
  // Streak achievements
  {
    id: "streak-3",
    slug: "streak-3",
    title: "Hat Trick",
    description: "Practice 3 days in a row",
    category: "streak",
    icon: "fire",
    xpReward: 50,
    requirement: { type: "streak_days", value: 3 },
  },
  {
    id: "streak-7",
    slug: "streak-7",
    title: "Week Warrior",
    description: "Practice 7 days in a row",
    category: "streak",
    icon: "fire",
    xpReward: 100,
    requirement: { type: "streak_days", value: 7 },
  },
  {
    id: "streak-30",
    slug: "streak-30",
    title: "Monthly Master",
    description: "Practice 30 days in a row",
    category: "streak",
    icon: "trophy",
    xpReward: 300,
    requirement: { type: "streak_days", value: 30 },
  },
  {
    id: "streak-100",
    slug: "streak-100",
    title: "Century Club",
    description: "Practice 100 days in a row",
    category: "streak",
    icon: "crown",
    xpReward: 1000,
    requirement: { type: "streak_days", value: 100 },
  },
  // XP achievements
  {
    id: "xp-500",
    slug: "xp-500",
    title: "First Steps",
    description: "Earn 500 XP total",
    category: "xp",
    icon: "star",
    xpReward: 25,
    requirement: { type: "total_xp", value: 500 },
  },
  {
    id: "xp-1500",
    slug: "xp-1500",
    title: "Rising Star",
    description: "Earn 1,500 XP total",
    category: "xp",
    icon: "star",
    xpReward: 50,
    requirement: { type: "total_xp", value: 1500 },
  },
  {
    id: "xp-5000",
    slug: "xp-5000",
    title: "XP Collector",
    description: "Earn 5,000 XP total",
    category: "xp",
    icon: "gem",
    xpReward: 200,
    requirement: { type: "total_xp", value: 5000 },
  },
  // Lesson achievements
  {
    id: "lessons-1",
    slug: "first-lesson",
    title: "First Lesson",
    description: "Complete your first lesson",
    category: "lessons",
    icon: "book",
    xpReward: 30,
    requirement: { type: "lessons_completed", value: 1 },
  },
  {
    id: "lessons-10",
    slug: "lessons-10",
    title: "Student",
    description: "Complete 10 lessons",
    category: "lessons",
    icon: "book",
    xpReward: 75,
    requirement: { type: "lessons_completed", value: 10 },
  },
  {
    id: "lessons-50",
    slug: "lessons-50",
    title: "Scholar",
    description: "Complete 50 lessons",
    category: "lessons",
    icon: "mortarboard",
    xpReward: 250,
    requirement: { type: "lessons_completed", value: 50 },
  },
  // Vocabulary achievements
  {
    id: "vocab-50",
    slug: "vocab-50",
    title: "Word Collector",
    description: "Learn 50 new words",
    category: "vocabulary",
    icon: "dictionary",
    xpReward: 60,
    requirement: { type: "words_learned", value: 50 },
  },
  {
    id: "vocab-200",
    slug: "vocab-200",
    title: "Wordsmith",
    description: "Learn 200 new words",
    category: "vocabulary",
    icon: "dictionary",
    xpReward: 150,
    requirement: { type: "words_learned", value: 200 },
  },
  // Conversation achievements
  {
    id: "convo-1",
    slug: "first-conversation",
    title: "First Chat",
    description: "Have your first AI conversation",
    category: "conversation",
    icon: "chat",
    xpReward: 30,
    requirement: { type: "conversations", value: 1 },
  },
  {
    id: "convo-10",
    slug: "convo-10",
    title: "Chatty",
    description: "Have 10 conversations",
    category: "conversation",
    icon: "chat",
    xpReward: 100,
    requirement: { type: "conversations", value: 10 },
  },
];

export function checkNewAchievements(
  existingIds: string[],
  stats: {
    currentStreak: number;
    totalXp: number;
    lessonsCompleted: number;
    wordsLearned: number;
    conversations: number;
  }
): Achievement[] {
  return ACHIEVEMENTS.filter((a) => {
    if (existingIds.includes(a.id)) return false;

    const { type, value } = a.requirement;
    switch (type) {
      case "streak_days":
        return stats.currentStreak >= value;
      case "total_xp":
        return stats.totalXp >= value;
      case "lessons_completed":
        return stats.lessonsCompleted >= value;
      case "words_learned":
        return stats.wordsLearned >= value;
      case "conversations":
        return stats.conversations >= value;
      default:
        return false;
    }
  });
}
