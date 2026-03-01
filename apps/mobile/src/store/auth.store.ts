import { create } from "zustand";
import * as SecureStore from "expo-secure-store";

interface User {
  id: string;
  name: string;
  email?: string;
  currentLevel: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isLoaded: boolean;
  setAuth: (token: string, user: User) => Promise<void>;
  clearAuth: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isLoaded: false,

  setAuth: async (token, user) => {
    await SecureStore.setItemAsync("speakly_token", token);
    await SecureStore.setItemAsync("speakly_user", JSON.stringify(user));
    set({ token, user });
  },

  clearAuth: async () => {
    await SecureStore.deleteItemAsync("speakly_token");
    await SecureStore.deleteItemAsync("speakly_user");
    set({ token: null, user: null });
  },

  loadFromStorage: async () => {
    const token = await SecureStore.getItemAsync("speakly_token");
    const userStr = await SecureStore.getItemAsync("speakly_user");
    const user = userStr ? JSON.parse(userStr) as User : null;
    set({ token, user, isLoaded: true });
  },
}));
