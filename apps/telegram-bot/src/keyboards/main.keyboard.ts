import { InlineKeyboard, Keyboard } from "grammy";

export const mainMenuKeyboard = new Keyboard()
  .text("💬 Chat Practice").text("📚 Lessons").row()
  .text("🎤 Voice Practice").text("📊 My Progress").row()
  .text("🔤 Translate").text("🏆 Achievements").row()
  .text("⚙️ Settings").resized();

export const conversationTopicsKeyboard = new InlineKeyboard()
  .text("🗣️ Free Conversation", "topic:free").row()
  .text("💼 Business English", "topic:business").row()
  .text("✈️ Travel & Tourism", "topic:travel").row()
  .text("🎓 Job Interview Prep", "topic:interview").row()
  .text("📰 Daily News & Events", "topic:news");

export const lessonMenuKeyboard = new InlineKeyboard()
  .text("▶️ Continue", "lesson:continue").row()
  .text("📖 Browse Lessons", "lesson:browse").row()
  .text("🎲 Random Lesson", "lesson:random");

export const yesNoKeyboard = new InlineKeyboard()
  .text("✅ Yes", "confirm:yes")
  .text("❌ No", "confirm:no");

export const endConversationKeyboard = new InlineKeyboard()
  .text("🔚 End Conversation", "conv:end")
  .text("📊 See Stats", "conv:stats");

export const TOPICS: Record<string, string> = {
  free: "Free conversation practice",
  business: "Business English — emails, meetings, presentations",
  travel: "Travel & Tourism — airports, hotels, directions",
  interview: "Job Interview Preparation — common questions and answers",
  news: "Discussing daily news and current events",
};
