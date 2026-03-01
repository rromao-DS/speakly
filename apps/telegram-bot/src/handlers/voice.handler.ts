import { Bot } from "grammy";
import { BotContext } from "../context";
import { sendVoice, startConversation, loginWithTelegram } from "../api.client";
import axios from "axios";

export function registerVoiceHandler(bot: Bot<BotContext>) {
  bot.on("message:voice", async (ctx) => {
    await ctx.replyWithChatAction("typing");

    let token = ctx.session.userToken;

    if (!token && ctx.from) {
      token = await loginWithTelegram(String(ctx.from.id), ctx.from.first_name);
      ctx.session.userToken = token;
    }

    if (!ctx.session.conversationId) {
      const convId = await startConversation(token!);
      ctx.session.conversationId = convId;
    }

    try {
      // Download voice file from Telegram
      const voice = ctx.message.voice;
      const file = await ctx.api.getFile(voice.file_id);
      const fileUrl = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${file.file_path}`;

      const response = await axios.get<ArrayBuffer>(fileUrl, {
        responseType: "arraybuffer",
      });

      const audioBuffer = Buffer.from(response.data);

      const result = await sendVoice(
        token!,
        ctx.session.conversationId!,
        audioBuffer,
        "audio/ogg"
      );

      let replyText =
        `🎤 *I heard:* _"${result.transcription}"_\n\n` +
        result.message.content;

      if (result.correction?.hasErrors) {
        const corrections = result.correction.corrections
          ?.map(
            (c: { original: string; corrected: string; explanation: string }) =>
              `• _"${c.original}"_ → *"${c.corrected}"*`
          )
          .join("\n");

        if (corrections) {
          replyText += `\n\n✏️ *Pronunciation note:*\n${corrections}`;
        }
      }

      replyText += `\n\n⭐ +${result.xpEarned} XP (voice bonus!)`;

      await ctx.reply(replyText, { parse_mode: "Markdown" });
    } catch (err) {
      console.error("Voice error:", err);
      await ctx.reply(
        "❌ Could not process your voice message. Please try again or type your message."
      );
    }
  });
}
