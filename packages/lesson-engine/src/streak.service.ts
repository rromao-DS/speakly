export interface StreakResult {
  currentStreak: number;
  isActive: boolean;
  isBroken: boolean;
  longestStreak: number;
}

export class StreakService {
  private toDateStr(date: Date): string {
    return date.toISOString().split("T")[0];
  }

  private daysDiff(a: Date, b: Date): number {
    const msPerDay = 1000 * 60 * 60 * 24;
    const aDay = new Date(this.toDateStr(a));
    const bDay = new Date(this.toDateStr(b));
    return Math.round((bDay.getTime() - aDay.getTime()) / msPerDay);
  }

  processActivity(
    lastActiveDate: Date | null,
    currentStreak: number,
    longestStreak: number
  ): StreakResult {
    const today = new Date();

    if (!lastActiveDate) {
      return {
        currentStreak: 1,
        isActive: true,
        isBroken: false,
        longestStreak: Math.max(1, longestStreak),
      };
    }

    const diff = this.daysDiff(lastActiveDate, today);

    if (diff === 0) {
      // Already active today
      return {
        currentStreak,
        isActive: true,
        isBroken: false,
        longestStreak,
      };
    }

    if (diff === 1) {
      // Consecutive day
      const newStreak = currentStreak + 1;
      return {
        currentStreak: newStreak,
        isActive: true,
        isBroken: false,
        longestStreak: Math.max(newStreak, longestStreak),
      };
    }

    // Streak broken
    return {
      currentStreak: 1,
      isActive: true,
      isBroken: true,
      longestStreak,
    };
  }

  isStreakAtRisk(lastActiveDate: Date | null): boolean {
    if (!lastActiveDate) return false;
    const diff = this.daysDiff(lastActiveDate, new Date());
    return diff === 1; // They haven't practiced today yet but yesterday they did
  }

  getStreakMessage(streak: number, isBroken: boolean): string {
    if (isBroken) {
      return "Your streak was broken. Start a new one today! Every day counts.";
    }
    if (streak === 1) return "Great start! Come back tomorrow to build your streak!";
    if (streak === 7) return "7-day streak! You're on fire! Keep it up!";
    if (streak === 14) return "Two weeks straight! Incredible dedication!";
    if (streak === 30) return "30-day streak! You're a true language champion!";
    if (streak === 100) return "100 days! You're unstoppable!";
    if (streak % 10 === 0) return `${streak}-day streak! Amazing consistency!`;
    return `${streak}-day streak! Keep going!`;
  }
}
