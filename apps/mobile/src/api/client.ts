import axios from "axios";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";

const API_URL =
  Constants.expoConfig?.extra?.apiUrl ?? "http://localhost:3001/api/v1";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("speakly_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      await SecureStore.deleteItemAsync("speakly_token");
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (data: object) => api.post("/auth/register", data),
  login: (data: object) => api.post("/auth/login", data),
};

export const conversationsApi = {
  start: (topic?: string) => api.post("/conversations", { topic }),
  sendMessage: (id: string, text: string) =>
    api.post(`/conversations/${id}/messages`, { text }),
  list: () => api.get("/conversations"),
  translate: (text: string, direction: string) =>
    api.post("/conversations/translate", { text, direction }),
};

export const progressApi = {
  getDashboard: () => api.get("/progress/dashboard"),
  getLeaderboard: () => api.get("/progress/leaderboard"),
};

export const lessonsApi = {
  list: () => api.get("/lessons"),
  get: (id: string) => api.get(`/lessons/${id}`),
  complete: (id: string, score: number, timeSpentSeconds: number) =>
    api.post(`/lessons/${id}/complete`, { score, timeSpentSeconds }),
};
