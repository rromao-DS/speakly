import { Bot, InlineKeyboard } from "grammy";
import { BotContext } from "../context";
import { getLessons } from "../api.client";

export function registerLessonHandler(bot: Bot<BotContext>) {
  bot.command("lesson", handleLesson);
  bot.hears("📚 Lessons", handleLesson);

  async function handleLesson(ctx: BotContext) {
    const token = ctx.session.userToken;
    if (!token) { await ctx.reply("Please send /start first."); return; }

    try {
      const data = await getLessons(token);
      const lessons = data.lessons ?? [];

      if (lessons.length === 0) {
        await ctx.reply(
          "📚 No lessons available yet. New lessons are being added regularly — check back soon!",
        );
        return;
      }

      const incomplete = lessons.filter((l: { completed: boolean }) => !l.completed);
      const next = incomplete[0];

      const keyboard = new InlineKeyboard();

      if (next) {
        keyboard.text(`▶️ ${next.title}`, `lesson:start:${next.id}`).row();
      }

      lessons.slice(0, 5).forEach((l: { id: string; title: string; completed: boolean; level: string; xpReward: number }) => {
        const prefix = l.completed ? "✅" : "📖";
        keyboard
          .text(`${prefix} ${l.title} (${l.level} • ${l.xpReward} XP)`, `lesson:start:${l.id}`)
          .row();
      });

      await ctx.reply(
        `📚 *Your Lessons*\n\n` +
        `${next ? `▶️ Next up: *${next.title}*` : "All lessons complete! Great work!"}\n\n` +
        `Choose a lesson to start:`,
        { parse_mode: "Markdown", reply_markup: keyboard }
      );
    } catch (err) {
      console.error("Lesson error:", err);
      await ctx.reply("❌ Could not load lessons. Try again.");
    }
  }

  bot.callbackQuery(/^lesson:start:(.+)$/, async (ctx) => {
    const lessonId = ctx.match[1];
    await ctx.answerCallbackQuery("Loading lesson...");

    await ctx.editMessageText(
      `📖 *Lesson Started*\n\nThis lesson is now active. Web and mobile apps have the full interactive experience with exercises and XP tracking.\n\nFor now, let's practice via conversation!\n\nUse /chat to start a practice session related to this lesson topic.`,
      { parse_mode: "Markdown" }
    );

    // In a full implementation, this would load the lesson exercises interactively
    console.log("Starting lesson:", lessonId);
  });
}
