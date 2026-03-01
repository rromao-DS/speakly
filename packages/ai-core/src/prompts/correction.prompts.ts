import { NativeLanguage } from "@speakly/shared";

export function buildCorrectionPrompt(
  text: string,
  nativeLanguage: NativeLanguage
): string {
  const nativeLang = nativeLanguage.startsWith("pt") ? "Portuguese" : nativeLanguage;

  return `You are an expert English language corrector. Analyze the following text written by a ${nativeLang} speaker learning English.

Text to analyze: "${text}"

Return a JSON response with this exact structure:
{
  "hasErrors": boolean,
  "correctedText": "the corrected version, or null if no errors",
  "corrections": [
    {
      "original": "the wrong part",
      "corrected": "the correct version",
      "explanation": "clear, friendly explanation in simple English",
      "category": "grammar|vocabulary|preposition|tense|article|spelling|word_order"
    }
  ],
  "encouragement": "a short motivating message (1 sentence)",
  "overallScore": number (0-100, based on accuracy)
}

If the text is correct, return hasErrors: false, corrections: [], and a praise message.
Be encouraging, not harsh. Focus on the most important errors (max 3 corrections).`;
}

export function buildGrammarExplanationPrompt(
  error: string,
  correction: string,
  level: string
): string {
  return `Explain this English grammar correction to a ${level} level learner in simple, friendly terms.

Error: "${error}"
Correct form: "${correction}"

Give:
1. A clear explanation (2-3 sentences)
2. One more example of the correct usage
3. A memory tip to avoid this mistake again

Keep it encouraging and practical.`;
}
