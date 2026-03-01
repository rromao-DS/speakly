import { NativeLanguage } from "@speakly/shared";

export function buildTranslationPrompt(
  text: string,
  direction: "en-to-native" | "native-to-en",
  nativeLanguage: NativeLanguage
): string {
  const nativeLang = nativeLanguage.startsWith("pt") ? "Portuguese (Brazilian)" : nativeLanguage;
  const from = direction === "en-to-native" ? "English" : nativeLang;
  const to = direction === "en-to-native" ? nativeLang : "English";

  return `Translate the following text from ${from} to ${to}.

Text: "${text}"

Return JSON with this structure:
{
  "original": "${text}",
  "translated": "the translation",
  "pronunciation": "phonetic guide for the translated text (IPA or simplified)",
  "alternatives": ["alternative translation 1", "alternative translation 2"],
  "usageExamples": [
    "Example sentence 1 using the key phrase",
    "Example sentence 2 in a different context"
  ],
  "notes": "any cultural or usage notes relevant for a learner (optional)"
}

Keep the translation natural and contextually appropriate.`;
}

export function buildVocabularyExplainerPrompt(
  word: string,
  nativeLanguage: NativeLanguage
): string {
  const nativeLang = nativeLanguage.startsWith("pt") ? "Portuguese" : nativeLanguage;

  return `Explain the English word/phrase "${word}" to a ${nativeLang} speaker learning English.

Return JSON:
{
  "word": "${word}",
  "translation": "translation in ${nativeLang}",
  "pronunciation": "IPA pronunciation",
  "partOfSpeech": "noun|verb|adjective|adverb|phrase",
  "definition": "clear definition in simple English",
  "examples": [
    { "sentence": "example sentence", "translation": "${nativeLang} translation" },
    { "sentence": "another example", "translation": "${nativeLang} translation" }
  ],
  "synonyms": ["word1", "word2"],
  "commonMistakes": "common mistake learners make with this word (if any)",
  "level": "A1|A2|B1|B2|C1|C2"
}`;
}
