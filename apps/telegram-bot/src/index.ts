import "dotenv/config";
import { Bot, session } from "grammy";
import { conversations, createConversation } from "@grammyjs/conversations";
import { registerStartHandler } from "./handlers/start.handler";
import { registerMenuHandler } from "./handlers/menu.handler";
import { registerChatHandler } from "./handlers/chat.handler";
import { registerVoiceHandler } from "./handlers/voice.handler";
import { registerLessonHandler } from "./handlers/lesson.handler";
import { registerProgressHandler } from "./handlers/progress.handler";
import { setupConversation } from "./scenes/setup.scene";
import type { BotContext, SessionData } from "./context";

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) throw new Error("TELEGRAM_BOT_TOKEN is required");

const bot = new Bot<BotContext>(token);

// Session middleware
bot.use(
  session({
    initial: (): SessionData => ({
      conversationId: null,
      isInLesson: false,
      awaitingTranslation: false,
      userToken: null,
    }),
  })
);

// Conversations middleware
bot.use(conversations());
bot.use(createConversation(setupConversation));

// Register all handlers
registerStartHandler(bot);
registerMenuHandler(bot);
registerChatHandler(bot);
registerVoiceHandler(bot);
registerLessonHandler(bot);
registerProgressHandler(bot);

// Error handler
bot.catch((err) => {
  console.error("Bot error:", err.error);
});

// Start
bot.start({
  onStart: () => console.log("Speakly Telegram bot started"),
});
