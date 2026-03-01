import { Bot } from "grammy";
import { BotContext } from "../context";
import { translate } from "../api.client";
import { mainMenuKeyboard } from "../keyboards/main.keyboard";

export function registerMenuHandler(bot: Bot<BotContext>) {
  bot.hears("⚙️ Settings", async (ctx) => {
    await ctx.reply(
      "⚙️ *Settings*\n\nManage your profile and preferences at:\n🌐 speakly.app/settings\n\nOr use these commands:\n• /setlevel — Change your English level\n• /setgoal — Change daily practice goal\n• /menu — Show main menu",
      { parse_mode: "Markdown" }
    );
  });

  bot.hears("🔤 Translate", async (ctx) => {
    ctx.session.awaitingTranslation = true;
    await ctx.reply(
      "🔤 *Translation Mode*\n\nSend me any word or phrase and I'll translate it!\n\n_Examples:_\ntranslate: deadline\ntranslate: I'm overwhelmed\ntraduzir: good morning",
      { parse_mode: "Markdown" }
    );
  });

  bot.command("translate", async (ctx) => {
    const token = ctx.session.userToken;
    const word = ctx.match?.trim();

    if (!word) {
      await ctx.reply("Usage: /translate <word or phrase>\nExample: /translate deadline");
      return;
    }

    if (!token) { await ctx.reply("Please send /start first."); return; }

    try {
      const result = await translate(token, word, "en-to-native");

      await ctx.reply(
        `🔤 *${result.original}*\n` +
        `📝 ${result.translated}\n` +
        (result.pronunciation ? `🔊 /${result.pronunciation}/\n` : "") +
        (result.usageExamples?.length
          ? `\n💬 _${result.usageExamples[0]}_`
          : ""),
        { parse_mode: "Markdown" }
      );
    } catch {
      await ctx.reply("❌ Translation failed. Try again.");
    }
  });

  bot.command("menu", async (ctx) => {
    await ctx.reply(
      "🎯 *Main Menu*\n\nWhat would you like to do?",
      { parse_mode: "Markdown", reply_markup: mainMenuKeyboard }
    );
  });
}
