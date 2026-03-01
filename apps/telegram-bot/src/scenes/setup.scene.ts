import { Conversation } from "@grammyjs/conversations";
import { BotContext } from "../context";

export async function setupConversation(
  conversation: Conversation<BotContext>,
  ctx: BotContext
) {
  await ctx.reply(
    "👋 Let's set up your profile!\n\nWhat is your English level?\n\n1️⃣ A1 - Beginner\n2️⃣ A2 - Elementary\n3️⃣ B1 - Intermediate\n4️⃣ B2 - Upper Intermediate\n5️⃣ C1 - Advanced"
  );

  const levelCtx = await conversation.wait();
  const levelInput = levelCtx.message?.text?.trim() ?? "1";
  const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const levelIdx = parseInt(levelInput) - 1;
  const level = levels[levelIdx] ?? "A1";

  await ctx.reply(
    `Great! Level *${level}* selected.\n\nWhat are your main goals? (reply with numbers, e.g. "1 3")\n\n1️⃣ Daily conversation\n2️⃣ Business English\n3️⃣ Travel\n4️⃣ Job interviews`,
    { parse_mode: "Markdown" }
  );

  const goalsCtx = await conversation.wait();
  const goalsInput = goalsCtx.message?.text ?? "1";

  const goalMap: Record<string, string> = {
    "1": "daily_conversation",
    "2": "business_english",
    "3": "travel",
    "4": "job_interview",
  };

  const goals = goalsInput
    .split(/\s+/)
    .map((n) => goalMap[n])
    .filter(Boolean);

  await ctx.reply(
    `✅ Profile set up! Level: *${level}*, Goals: *${goals.join(", ")}*\n\nYou're ready to start learning! Type /menu to see all options.`,
    { parse_mode: "Markdown" }
  );

  return { level, goals };
}
