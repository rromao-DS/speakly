import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { ClaudeClient, WhisperClient } from "@speakly/ai-core";
import { buildConversationSystemPrompt } from "@speakly/ai-core";
import { MAX_CONVERSATION_HISTORY, XP_REWARDS } from "@speakly/shared";
import type { ConversationContext } from "@speakly/ai-core";

@Injectable()
export class ConversationsService {
  constructor(
    private prisma: PrismaService,
    private claude: ClaudeClient,
    private whisper: WhisperClient
  ) {}

  async startConversation(userId: string, topic?: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { progress: true },
    });

    const conversation = await this.prisma.conversation.create({
      data: { userId, topic },
    });

    const systemPrompt = buildConversationSystemPrompt({
      userId,
      userName: user.name,
      nativeLanguage: user.nativeLanguage as ConversationContext["nativeLanguage"],
      currentLevel: user.currentLevel as ConversationContext["currentLevel"],
      learningGoals: user.learningGoals as ConversationContext["learningGoals"],
      conversationHistory: [],
      topic,
    });

    // Store system message
    await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "system",
        type: "text",
        content: systemPrompt,
      },
    });

    return conversation;
  }

  async sendMessage(userId: string, conversationId: string, text: string) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, userId },
      include: {
        messages: {
          where: { role: { not: "system" } },
          orderBy: { createdAt: "asc" },
          take: MAX_CONVERSATION_HISTORY,
        },
      },
    });

    if (!conversation) throw new NotFoundException("Conversation not found");

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });

    const ctx: ConversationContext = {
      userId,
      userName: user.name,
      nativeLanguage: user.nativeLanguage as ConversationContext["nativeLanguage"],
      currentLevel: user.currentLevel as ConversationContext["currentLevel"],
      learningGoals: user.learningGoals as ConversationContext["learningGoals"],
      conversationHistory: conversation.messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      topic: conversation.topic ?? undefined,
    };

    // Save user message
    await this.prisma.message.create({
      data: {
        conversationId,
        role: "user",
        type: "text",
        content: text,
      },
    });

    // Get AI response
    const aiResponse = await this.claude.chat(text, ctx);

    // Save assistant message
    const assistantMessage = await this.prisma.message.create({
      data: {
        conversationId,
        role: "assistant",
        type: "text",
        content: aiResponse.reply,
        corrections: aiResponse.correction ? JSON.parse(JSON.stringify(aiResponse.correction)) : undefined,
      },
    });

    // Award XP
    await this.awardConversationXp(userId, aiResponse.xpEarned);

    return {
      message: assistantMessage,
      correction: aiResponse.correction,
      xpEarned: aiResponse.xpEarned,
    };
  }

  async sendVoiceMessage(
    userId: string,
    conversationId: string,
    audioBuffer: Buffer,
    mimeType: string
  ) {
    const transcription = await this.whisper.transcribeBuffer(
      audioBuffer,
      mimeType
    );

    const result = await this.sendMessage(userId, conversationId, transcription);

    return {
      ...result,
      transcription,
      xpEarned: result.xpEarned + XP_REWARDS.VOICE_MESSAGE,
    };
  }

  async getConversation(userId: string, conversationId: string) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, userId },
      include: {
        messages: {
          where: { role: { not: "system" } },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!conversation) throw new NotFoundException("Conversation not found");
    return conversation;
  }

  async listConversations(userId: string, page = 1, limit = 10) {
    const [conversations, total] = await this.prisma.$transaction([
      this.prisma.conversation.findMany({
        where: { userId },
        orderBy: { startedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: { select: { messages: true } },
        },
      }),
      this.prisma.conversation.count({ where: { userId } }),
    ]);

    return { conversations, total, page, limit };
  }

  async translate(
    userId: string,
    text: string,
    direction: "en-to-native" | "native-to-en"
  ) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });

    return this.claude.translate(
      text,
      direction,
      user.nativeLanguage as ConversationContext["nativeLanguage"]
    );
  }

  private async awardConversationXp(userId: string, amount: number) {
    await this.prisma.$transaction([
      this.prisma.xpEvent.create({
        data: { userId, amount, source: "conversation" },
      }),
      this.prisma.userProgress.update({
        where: { userId },
        data: { totalXp: { increment: amount } },
      }),
    ]);
  }
}
