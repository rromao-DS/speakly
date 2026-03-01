import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: string;
  name: string;
  email?: string;
  currentLevel: string;
  nativeLanguage: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => {
        localStorage.setItem("speakly_token", token);
        set({ token, user });
      },
      clearAuth: () => {
        localStorage.removeItem("speakly_token");
        set({ token: null, user: null });
      },
    }),
    { name: "speakly-auth" }
  )
);

interface ConversationState {
  activeConversationId: string | null;
  messages: ConversationMessage[];
  isTyping: boolean;
  setActiveConversation: (id: string) => void;
  addMessage: (msg: ConversationMessage) => void;
  setTyping: (typing: boolean) => void;
  clearConversation: () => void;
}

interface ConversationMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  correction?: unknown;
  xpEarned?: number;
  createdAt: Date;
}

export const useConversationStore = create<ConversationState>((set) => ({
  activeConversationId: null,
  messages: [],
  isTyping: false,
  setActiveConversation: (id) => set({ activeConversationId: id, messages: [] }),
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  setTyping: (typing) => set({ isTyping: typing }),
  clearConversation: () =>
    set({ activeConversationId: null, messages: [] }),
}));

interface ProgressState {
  totalXp: number;
  currentStreak: number;
  currentLevel: string;
  addXp: (amount: number) => void;
  setProgress: (xp: number, streak: number, level: string) => void;
}

export const useProgressStore = create<ProgressState>((set) => ({
  totalXp: 0,
  currentStreak: 0,
  currentLevel: "A1",
  addXp: (amount) =>
    set((state) => ({ totalXp: state.totalXp + amount })),
  setProgress: (xp, streak, level) =>
    set({ totalXp: xp, currentStreak: streak, currentLevel: level }),
}));
