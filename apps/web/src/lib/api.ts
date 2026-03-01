import axios from "axios";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
});

// Attach token from localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("speakly_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("speakly_token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  register: (data: object) => api.post("/auth/register", data),
  login: (data: object) => api.post("/auth/login", data),
};

// Users
export const usersApi = {
  getProfile: () => api.get("/users/me"),
  updateProfile: (data: object) => api.patch("/users/me", data),
  getAchievements: () => api.get("/users/me/achievements"),
  getVocabulary: (page = 1) =>
    api.get(`/users/me/vocabulary?page=${page}`),
};

// Conversations
export const conversationsApi = {
  start: (topic?: string) => api.post("/conversations", { topic }),
  sendMessage: (id: string, text: string) =>
    api.post(`/conversations/${id}/messages`, { text }),
  sendVoice: (id: string, formData: FormData) =>
    api.post(`/conversations/${id}/voice`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  list: (page = 1) => api.get(`/conversations?page=${page}`),
  get: (id: string) => api.get(`/conversations/${id}`),
  translate: (text: string, direction: "en-to-native" | "native-to-en") =>
    api.post("/conversations/translate", { text, direction }),
};

// Lessons
export const lessonsApi = {
  list: () => api.get("/lessons"),
  get: (id: string) => api.get(`/lessons/${id}`),
  complete: (id: string, score: number, timeSpentSeconds: number) =>
    api.post(`/lessons/${id}/complete`, { score, timeSpentSeconds }),
};

// Progress
export const progressApi = {
  getProgress: () => api.get("/progress/me"),
  getDashboard: () => api.get("/progress/dashboard"),
  getLeaderboard: (limit = 10) =>
    api.get(`/progress/leaderboard?limit=${limit}`),
};
