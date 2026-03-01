import { Bot } from "grammy";
import { BotContext } from "../context";
import { getProgress } from "../api.client";

const LEVEL_EMOJIS: Record<string, string> = {
  A1: "🌱", A2: "🌿", B1: "🌳", B2: "🏅", C1: "🥇", C2: "👑",
};

export function registerProgressHandler(bot: Bot<BotContext>) {
  bot.command("progress", handleProgress);
  bot.command("streak", handleProgress);

  bot.hears("📊 My Progress", handleProgress);
  bot.hears("🏆 Achievements", async (ctx) => {
    const token = ctx.session.userToken;
    if (!token) { await ctx.reply("Please send /start first."); return; }

    try {
      const data = await getProgress(token);
      const achievements = data.recentAchievements ?? [];

      if (achievements.length === 0) {
        await ctx.reply(
          "🏆 *Achievements*\n\nNo achievements yet — keep practicing to unlock them!",
          { parse_mode: "Markdown" }
        );
        return;
      }

      const list = achievements
        .map((a: { achievement: { title: string; description: string }; unlockedAt: string }) =>
          `🏅 *${a.achievement.title}*\n   ${a.achievement.description}\n   _Unlocked ${new Date(a.unlockedAt).toLocaleDateString()}_`
        )
        .join("\n\n");

      await ctx.reply(
        `🏆 *Your Recent Achievements*\n\n${list}`,
        { parse_mode: "Markdown" }
      );
    } catch {
      await ctx.reply("❌ Could not load achievements.");
    }
  });

  async function handleProgress(ctx: BotContext) {
    const token = ctx.session.userToken;
    if (!token) { await ctx.reply("Please send /start first."); return; }

    try {
      const data = await getProgress(token);
      const p = data.progress;

      if (!p) {
        await ctx.reply("No progress data yet. Start a lesson or conversation!");
        return;
      }

      const levelEmoji = LEVEL_EMOJIS[p.currentLevel] ?? "📚";
      const streakEmoji = p.currentStreak >= 7 ? "🔥" : "⚡";
      const xp = data.xpProgress;

      let msg =
        `📊 *Your Progress*\n\n` +
        `${levelEmoji} Level: *${p.currentLevel}*\n` +
        `⭐ Total XP: *${p.totalXp.toLocaleString()}*\n`;

      if (xp?.nextLevel) {
        msg += `📈 Next level: *${xp.nextLevel}* (${xp.current}/${xp.required} XP — ${xp.percentage}%)\n`;
      }

      msg +=
        `\n${streakEmoji} Current Streak: *${p.currentStreak} days*\n` +
        `🏅 Longest Streak: *${p.longestStreak} days*\n\n` +
        `📚 Lessons Completed: *${p.lessonsCompleted}*\n` +
        `💬 Conversations: *${p.conversationCount}*\n` +
        `📝 Words Learned: *${p.wordsLearned}*`;

      if (data.streakAtRisk) {
        msg += `\n\n⚠️ _Practice today to keep your streak!_`;
      }

      await ctx.reply(msg, { parse_mode: "Markdown" });
    } catch (err) {
      console.error("Progress error:", err);
      await ctx.reply("❌ Could not load progress. Try again.");
    }
  }
}
