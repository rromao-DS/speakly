import { LanguageLevel } from "@speakly/shared";

export function buildPronunciationFeedbackPrompt(
  transcription: string,
  expectedText: string,
  level: LanguageLevel
): string {
  return `You are a pronunciation coach for English learners. Analyze the following voice transcription.

Expected text: "${expectedText}"
What the student actually said (transcription): "${transcription}"
Student level: ${level}

Provide feedback in JSON:
{
  "accuracy": number (0-100, how close the transcription matches expected),
  "feedback": "friendly overall feedback (2-3 sentences)",
  "issues": [
    {
      "word": "problematic word",
      "expected": "how it should sound",
      "tip": "specific tip to improve this sound"
    }
  ],
  "strengths": "what the student did well",
  "practiceExercise": "a specific exercise to improve pronunciation",
  "overallGrade": "Excellent|Good|Needs Practice|Keep Trying"
}

Be encouraging. For beginners (A1-A2), focus on the most critical sounds only.`;
}

export function buildSpeakingPrompt(topic: string, level: string): string {
  return `Give a speaking exercise prompt for a ${level} English learner.

Topic: ${topic}

Return JSON:
{
  "prompt": "What to say / speak about (clear instructions)",
  "hints": ["helpful vocabulary or phrase 1", "helpful phrase 2", "helpful phrase 3"],
  "expectedDuration": "30 seconds | 1 minute | 2 minutes",
  "evaluationCriteria": ["criterion 1", "criterion 2", "criterion 3"]
}`;
}
