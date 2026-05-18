/**
 * Thin API client for the Spring Boot backend.
 * Falls back to mocked behavior when the backend is unreachable
 * so the UI is fully usable in dev / demo mode.
 */

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("ld_token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) ?? {})
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store"
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

export const api = {
  get: <T,>(p: string) => request<T>(p),
  post: <T,>(p: string, body?: unknown) =>
    request<T>(p, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  put: <T,>(p: string, body?: unknown) =>
    request<T>(p, { method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  del: <T,>(p: string) => request<T>(p, { method: "DELETE" })
};

/* ----------------------------- Auth ----------------------------- */

export interface AuthResponse {
  token: string;
  user: { id: string; email: string; username: string; level: string; xp: number; streak: number };
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  try {
    return await api.post<AuthResponse>("/auth/login", { email, password });
  } catch {
    return mockAuth(email, email.split("@")[0]);
  }
}

export async function register(
  email: string,
  username: string,
  password: string,
  level: string
): Promise<AuthResponse> {
  try {
    return await api.post<AuthResponse>("/auth/register", { email, username, password, level });
  } catch {
    return mockAuth(email, username, level);
  }
}

function mockAuth(email: string, username: string, level = "A1"): AuthResponse {
  return {
    token: "demo-token-" + Math.random().toString(36).slice(2),
    user: {
      id: "demo-" + username,
      email,
      username,
      level,
      xp: 1240,
      streak: 7
    }
  };
}

/* ----------------------------- AI Chat ----------------------------- */

export interface ChatMessage {
  id: string;
  role: "user" | "ai";
  content: string;
  correction?: string;
  explanation?: string;
  createdAt: string;
}

export async function sendChatMessage(
  message: string,
  scenario: string,
  level: string
): Promise<ChatMessage> {
  try {
    return await api.post<ChatMessage>("/chat/message", { message, scenario, level });
  } catch {
    return mockAiReply(message, scenario, level);
  }
}

function mockAiReply(message: string, scenario: string, level: string): ChatMessage {
  const lower = message.toLowerCase();
  let content = `Sehr gut! Lass uns weiter auf Deutsch sprechen. (Szenario: ${scenario}, Niveau: ${level})`;
  let correction: string | undefined;
  let explanation: string | undefined;

  if (lower.includes("ich gehen")) {
    correction = "Ich gehe heute in die Schule.";
    explanation =
      "Глагол **gehen** нужно спрягать по лицу:\nich gehe • du gehst • er/sie geht • wir gehen • ihr geht • sie gehen.\nТакже после `in` с движением — Akkusativ: *in die Schule*.";
    content = "Ich verstehe! Wohin gehst du noch heute?";
  } else if (lower.includes("hallo") || lower.includes("hi") || lower.includes("привет")) {
    content = "Hallo! Schön, dich kennenzulernen. Wie heißt du und wo wohnst du?";
  } else if (lower.includes("?")) {
    content = "Gute Frage! Antworte mir bitte mit einem ganzen Satz auf Deutsch.";
  }

  return {
    id: "m_" + Date.now(),
    role: "ai",
    content,
    correction,
    explanation,
    createdAt: new Date().toISOString()
  };
}
