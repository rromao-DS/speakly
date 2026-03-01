import { Context, SessionFlavor } from "grammy";
import { ConversationFlavor } from "@grammyjs/conversations";

export interface SessionData {
  conversationId: string | null;
  isInLesson: boolean;
  awaitingTranslation: boolean;
  userToken: string | null;
}

export type BotContext = Context & SessionFlavor<SessionData> & ConversationFlavor;
