import { Bot } from "grammy";
import { BotContext } from "../context";
import {
  sendMessage,
  startConversation,
  loginWithTelegram,
} from "../api.client";
import {
  conversationTopicsKeyboard,
  TOPICS,
  endConversationKeyboard,
} from "../keyboards/main.keyboard";

export function registerChatHandler(bot: Bot<BotContext>) {
  bot.command("chat", async (ctx) => {
    await ctx.reply(
      "💬 *What would you like to practice today?*\n\nChoose a topic or jump into free conversation:",
      {
        parse_mode: "Markdown",
        reply_markup: conversationTopicsKeyboard,
      }
    );
  });

  // Handle topic selection
  bot.callbackQuery(/^topic:(.+)$/, async (ctx) => {
    const topicKey = ctx.match[1];
    const topic = TOPICS[topicKey] ?? "Free conversation";

    await ctx.answerCallbackQuery();

    const token = ctx.session.userToken;
    if (!token) {
      await ctx.reply("Please send /start first.");
      return;
    }

    try {
      const conversationId = await startConversation(token, topic);
      ctx.session.conversationId = conversationId;

      await ctx.editMessageText(
        `✅ *${topic}*\n\nGreat choice! Just start typing in English and I'll respond.\n\n💡 Send a voice message to practice pronunciation.\nSend /end to finish the conversation.`,
        { parse_mode: "Markdown" }
      );
    } catch {
      await ctx.reply("❌ Could not start conversation. Try again.");
    }
  });

  // Handle end conversation
  bot.command("end", async (ctx) => {
    ctx.session.conversationId = null;
    await ctx.reply(
      "👋 Conversation ended! Great practice session.\n\nUse /progress to see your stats, or /chat to start a new conversation.",
      { reply_markup: { remove_keyboard: true } }
    );
  });

  bot.callbackQuery("conv:end", async (ctx) => {
    ctx.session.conversationId = null;
    await ctx.answerCallbackQuery("Conversation ended!");
    await ctx.reply(
      "👋 Conversation ended! Great practice session.\n\nUse /progress to see your stats.",
    );
  });

  // Handle regular text messages (main conversation loop)
  bot.on("message:text", async (ctx) => {
    const text = ctx.message.text;

    // Skip if it's a command
    if (text.startsWith("/")) return;

    // Handle translate shortcut: "translate: word"
    if (text.toLowerCase().startsWith("translate:") || text.toLowerCase().startsWith("traduzir:")) {
      const word = text.split(":").slice(1).join(":").trim();
      ctx.session.awaitingTranslation = false;

      const token = ctx.session.userToken;
      if (!token || !word) return;

      try {
        const result = await import("../api.client").then((m) =>
          m.translate(token, word, "en-to-native")
        );

        await ctx.reply(
          `🔤 *${result.original}*\n` +
          `📝 ${result.translated}\n` +
          (result.pronunciation ? `🔊 /${result.pronunciation}/\n` : "") +
          (result.usageExamples?.length
            ? `\n💬 Example: _${result.usageExamples[0]}_`
            : ""),
          { parse_mode: "Markdown" }
        );
        return;
      } catch {
        await ctx.reply("❌ Translation failed. Try again.");
        return;
      }
    }

    const token = ctx.session.userToken;

    // Auto-login if no token
    if (!token && ctx.from) {
      const newToken = await loginWithTelegram(
        String(ctx.from.id),
        ctx.from.first_name
      );
      ctx.session.userToken = newToken;

      const convId = await startConversation(newToken);
      ctx.session.conversationId = convId;
    }

    const conversationId = ctx.session.conversationId;
    const userToken = ctx.session.userToken!;

    if (!conversationId) {
      // Auto-start a free conversation
      const convId = await startConversation(userToken);
      ctx.session.conversationId = convId;
    }

    // Show typing indicator
    await ctx.replyWithChatAction("typing");

    try {
      const result = await sendMessage(
        userToken,
        ctx.session.conversationId!,
        text
      );

      let replyText = result.message.content;

      // Append correction if there are errors
      if (result.correction?.hasErrors && result.correction.corrections?.length > 0) {
        const corrections = result.correction.corrections
          .map(
            (c: { original: string; corrected: string; explanation: string }) =>
              `• _"${c.original}"_ → *"${c.corrected}"*\n  ${c.explanation}`
          )
          .join("\n");

        replyText += `\n\n✏️ *Quick correction:*\n${corrections}`;
      }

      // Append XP earned
      if (result.xpEarned > 0) {
        replyText += `\n\n⭐ +${result.xpEarned} XP`;
      }

      await ctx.reply(replyText, {
        parse_mode: "Markdown",
        reply_markup: endConversationKeyboard,
      });
    } catch (err) {
      console.error("Chat error:", err);
      await ctx.reply(
        "❌ I had trouble responding. Please try again.",
      );
    }
  });
}
