import { Bot } from "grammy";
import { BotContext } from "../context";
import { loginWithTelegram, startConversation } from "../api.client";
import { mainMenuKeyboard } from "../keyboards/main.keyboard";

export function registerStartHandler(bot: Bot<BotContext>) {
  bot.command("start", async (ctx) => {
    const user = ctx.from;
    if (!user) return;

    await ctx.reply("⏳ Setting up your account...");

    try {
      const token = await loginWithTelegram(
        String(user.id),
        user.first_name + (user.last_name ? ` ${user.last_name}` : "")
      );

      ctx.session.userToken = token;

      // Create initial conversation
      const conversationId = await startConversation(token);
      ctx.session.conversationId = conversationId;

      await ctx.reply(
        `🎉 *Welcome to Speakly, ${user.first_name}!*\n\n` +
        `I'm *Ally*, your personal English tutor. I'll help you:\n\n` +
        `✅ Practice conversation naturally\n` +
        `✅ Learn Business English\n` +
        `✅ Improve your pronunciation\n` +
        `✅ Track your progress with XP & streaks\n\n` +
        `Let's get started! What would you like to do?`,
        {
          parse_mode: "Markdown",
          reply_markup: mainMenuKeyboard,
        }
      );
    } catch (err) {
      console.error("Start error:", err);
      await ctx.reply(
        "❌ Something went wrong. Please try /start again.",
      );
    }
  });

  bot.command("help", async (ctx) => {
    await ctx.reply(
      `*Speakly Commands*\n\n` +
      `/start — Start or restart the bot\n` +
      `/chat — Start a conversation practice\n` +
      `/lesson — Browse and start lessons\n` +
      `/progress — See your stats\n` +
      `/translate — Translate a word or phrase\n` +
      `/streak — Check your streak\n` +
      `/help — Show this help message\n\n` +
      `💡 *Tips:*\n` +
      `• Send a voice message to practice pronunciation\n` +
      `• Use /translate before any word to look it up\n` +
      `• Practice every day to maintain your streak! 🔥`,
      { parse_mode: "Markdown" }
    );
  });
}
