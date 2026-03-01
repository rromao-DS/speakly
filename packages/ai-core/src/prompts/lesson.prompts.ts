import { LessonGenerationInput } from "../types";
import { LEVEL_LABELS } from "@speakly/shared";

export function buildLessonGenerationPrompt(input: LessonGenerationInput): string {
  const levelLabel = LEVEL_LABELS[input.level];

  return `Create an engaging English lesson for a ${levelLabel} (${input.level}) learner.

Category: ${input.category}
${input.focusArea ? `Focus area: ${input.focusArea}` : ""}
Learning goals: ${input.goals.map((g) => g.replace(/_/g, " ")).join(", ")}

Generate a complete lesson with this JSON structure:
{
  "title": "Lesson title",
  "description": "What the student will learn (2 sentences)",
  "vocabulary": [
    {
      "word": "word",
      "translation": "Portuguese translation",
      "pronunciation": "IPA",
      "exampleSentence": "example",
      "exampleTranslation": "translation"
    }
  ],
  "grammar": {
    "rule": "The grammar rule being taught",
    "explanation": "Clear explanation with examples",
    "commonMistakes": ["mistake 1", "mistake 2"]
  },
  "exercises": [
    {
      "type": "multiple_choice|fill_in_blank|translation|free_speaking",
      "prompt": "Exercise instruction",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "correct option or answer",
      "explanation": "why this is correct",
      "xpReward": 10
    }
  ],
  "conversationStarter": "A question to start a practice conversation about the lesson topic",
  "culturalNote": "Optional cultural insight relevant to this topic"
}

Include 5-8 vocabulary words and 4-6 exercises of mixed types.
Make it practical and relevant to real-life situations.`;
}

export function buildPlacementTestPrompt(level: string): string {
  return `Create a placement test with 10 questions to assess an English learner's level around ${level}.

Return JSON array of questions:
[
  {
    "question": "Question text",
    "type": "multiple_choice|fill_in_blank",
    "options": ["A", "B", "C", "D"],
    "correctAnswer": "correct answer",
    "level": "A1|A2|B1|B2|C1|C2",
    "skill": "grammar|vocabulary|reading|listening"
  }
]

Mix grammar, vocabulary, and comprehension questions.
Make them progressively harder.`;
}
