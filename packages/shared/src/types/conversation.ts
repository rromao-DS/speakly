export type MessageRole = "user" | "assistant" | "system";
export type MessageType = "text" | "audio" | "correction" | "translation";

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  type: MessageType;
  content: string;
  audioUrl?: string;
  transcription?: string;
  corrections?: GrammarCorrection[];
  translation?: string;
  createdAt: Date;
}

export interface GrammarCorrection {
  original: string;
  corrected: string;
  explanation: string;
  category: "grammar" | "vocabulary" | "preposition" | "tense" | "article";
}

export interface Conversation {
  id: string;
  userId: string;
  topic?: string;
  context?: string;
  messages: Message[];
  xpEarned: number;
  startedAt: Date;
  endedAt?: Date;
}

export interface ConversationSession {
  conversationId: string;
  userId: string;
  systemPrompt: string;
  history: Array<{ role: MessageRole; content: string }>;
}
