import Anthropic from "@anthropic-ai/sdk";
import {
  ConversationContext,
  ConversationResponse,
  CorrectionResult,
  TranslationResult,
} from "./types";
import {
  buildConversationSystemPrompt,
  buildCorrectionPrompt,
  buildTranslationPrompt,
  buildVocabularyExplainerPrompt,
} from "./prompts";
import { NativeLanguage, XP_REWARDS } from "@speakly/shared";

const MODEL = "claude-sonnet-4-6";
const MAX_TOKENS = 1024;

export class ClaudeClient {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async chat(
    userMessage: string,
    ctx: ConversationContext
  ): Promise<ConversationResponse> {
    const systemPrompt = buildConversationSystemPrompt(ctx);

    const messages: Anthropic.MessageParam[] = [
      ...ctx.conversationHistory.map((h) => ({
        role: h.role as "user" | "assistant",
        content: h.content,
      })),
      { role: "user", content: userMessage },
    ];

    const response = await this.client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: systemPrompt,
      messages,
    });

    const fullText =
      response.content[0].type === "text" ? response.content[0].text : "";

    return this.parseConversationResponse(fullText);
  }

  async correctText(
    text: string,
    nativeLanguage: NativeLanguage
  ): Promise<CorrectionResult> {
    const prompt = buildCorrectionPrompt(text, nativeLanguage);

    const response = await this.client.messages.create({
      model: MODEL,
      max_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    });

    const raw =
      response.content[0].type === "text" ? response.content[0].text : "{}";

    try {
      const parsed = JSON.parse(this.extractJson(raw));
      return {
        ...parsed,
        xpBonus: parsed.hasErrors ? 0 : XP_REWARDS.EXERCISE_PERFECT,
      };
    } catch {
      return {
        hasErrors: false,
        correctedText: text,
        corrections: [],
        encouragement: "Great job!",
        xpBonus: 0,
      };
    }
  }

  async translate(
    text: string,
    direction: "en-to-native" | "native-to-en",
    nativeLanguage: NativeLanguage
  ): Promise<TranslationResult> {
    const prompt = buildTranslationPrompt(text, direction, nativeLanguage);

    const response = await this.client.messages.create({
      model: MODEL,
      max_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    });

    const raw =
      response.content[0].type === "text" ? response.content[0].text : "{}";

    return JSON.parse(this.extractJson(raw));
  }

  async explainVocabulary(word: string, nativeLanguage: NativeLanguage) {
    const prompt = buildVocabularyExplainerPrompt(word, nativeLanguage);

    const response = await this.client.messages.create({
      model: MODEL,
      max_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    });

    const raw =
      response.content[0].type === "text" ? response.content[0].text : "{}";

    return JSON.parse(this.extractJson(raw));
  }

  async streamChat(
    userMessage: string,
    ctx: ConversationContext,
    onChunk: (text: string) => void
  ): Promise<string> {
    const systemPrompt = buildConversationSystemPrompt(ctx);

    const messages: Anthropic.MessageParam[] = [
      ...ctx.conversationHistory.map((h) => ({
        role: h.role as "user" | "assistant",
        content: h.content,
      })),
      { role: "user", content: userMessage },
    ];

    let fullText = "";

    const stream = await this.client.messages.stream({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: systemPrompt,
      messages,
    });

    for await (const chunk of stream) {
      if (
        chunk.type === "content_block_delta" &&
        chunk.delta.type === "text_delta"
      ) {
        fullText += chunk.delta.text;
        onChunk(chunk.delta.text);
      }
    }

    return fullText;
  }

  private parseConversationResponse(fullText: string): ConversationResponse {
    const jsonMatch = fullText.match(/```json\n([\s\S]*?)\n```/);
    const replyText = fullText.replace(/```json\n[\s\S]*?\n```/, "").trim();

    let correction: CorrectionResult | undefined;
    let xpEarned = XP_REWARDS.CONVERSATION_MESSAGE;

    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        correction = parsed.correction;
        xpEarned = parsed.xpEarned ?? XP_REWARDS.CONVERSATION_MESSAGE;
      } catch {
        // ignore parse errors
      }
    }

    return {
      reply: replyText,
      correction,
      xpEarned,
    };
  }

  private extractJson(text: string): string {
    const match = text.match(/\{[\s\S]*\}/);
    return match ? match[0] : "{}";
  }
}
