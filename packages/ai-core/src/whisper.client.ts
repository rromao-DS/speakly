import OpenAI from "openai";
import * as fs from "fs";
import { buildPronunciationFeedbackPrompt } from "./prompts/pronunciation.prompts";
import { PronunciationFeedback } from "./types";
import { LanguageLevel } from "@speakly/shared";
import Anthropic from "@anthropic-ai/sdk";

export class WhisperClient {
  private openai: OpenAI;
  private anthropic: Anthropic;

  constructor(openaiApiKey: string, anthropicApiKey: string) {
    this.openai = new OpenAI({ apiKey: openaiApiKey });
    this.anthropic = new Anthropic({ apiKey: anthropicApiKey });
  }

  async transcribeAudio(audioFilePath: string): Promise<string> {
    const audioFile = fs.createReadStream(audioFilePath);

    const transcription = await this.openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      language: "en",
    });

    return transcription.text;
  }

  async transcribeAndAnalyzePronunciation(
    audioFilePath: string,
    expectedText: string,
    level: LanguageLevel
  ): Promise<PronunciationFeedback> {
    const transcription = await this.transcribeAudio(audioFilePath);
    const prompt = buildPronunciationFeedbackPrompt(
      transcription,
      expectedText,
      level
    );

    const response = await this.anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    });

    const raw =
      response.content[0].type === "text" ? response.content[0].text : "{}";

    const match = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : "{}");

    return {
      transcription,
      accuracy: parsed.accuracy ?? 0,
      feedback: parsed.feedback ?? "",
      problematicSounds: parsed.issues?.map((i: { word: string }) => i.word) ?? [],
      suggestions: parsed.issues?.map((i: { tip: string }) => i.tip) ?? [],
    };
  }

  async transcribeBuffer(audioBuffer: Buffer, mimeType: string): Promise<string> {
    const { Blob } = await import("buffer");
    const blob = new Blob([audioBuffer], { type: mimeType });
    const file = new File([blob], "audio.ogg", { type: mimeType });

    const transcription = await this.openai.audio.transcriptions.create({
      file: file as Parameters<typeof this.openai.audio.transcriptions.create>[0]["file"],
      model: "whisper-1",
      language: "en",
    });

    return transcription.text;
  }
}
