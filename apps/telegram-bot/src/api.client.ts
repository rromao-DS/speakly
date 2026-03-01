import axios, { AxiosInstance } from "axios";
import FormData from "form-data";

const API_URL = process.env.API_URL ?? "http://localhost:3001/api/v1";

export function createApiClient(token?: string): AxiosInstance {
  return axios.create({
    baseURL: API_URL,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    timeout: 30000,
  });
}

export async function loginWithTelegram(
  telegramId: string,
  name: string
): Promise<string> {
  const api = createApiClient();
  const res = await api.post("/auth/telegram", { telegramId, name });
  return res.data.token as string;
}

export async function startConversation(
  token: string,
  topic?: string
): Promise<string> {
  const api = createApiClient(token);
  const res = await api.post("/conversations", { topic });
  return res.data.id as string;
}

export async function sendMessage(
  token: string,
  conversationId: string,
  text: string
) {
  const api = createApiClient(token);
  const res = await api.post(`/conversations/${conversationId}/messages`, {
    text,
  });
  return res.data;
}

export async function sendVoice(
  token: string,
  conversationId: string,
  audioBuffer: Buffer,
  mimeType: string
) {
  const api = createApiClient(token);
  const form = new FormData();
  form.append("audio", audioBuffer, {
    filename: "voice.ogg",
    contentType: mimeType,
  });
  const res = await api.post(
    `/conversations/${conversationId}/voice`,
    form,
    { headers: form.getHeaders() }
  );
  return res.data;
}

export async function getProgress(token: string) {
  const api = createApiClient(token);
  const res = await api.get("/progress/dashboard");
  return res.data;
}

export async function translate(
  token: string,
  text: string,
  direction: "en-to-native" | "native-to-en"
) {
  const api = createApiClient(token);
  const res = await api.post("/conversations/translate", { text, direction });
  return res.data;
}

export async function getLessons(token: string) {
  const api = createApiClient(token);
  const res = await api.get("/lessons");
  return res.data;
}
