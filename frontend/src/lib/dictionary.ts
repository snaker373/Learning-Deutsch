/**
 * Dictionary API client + types.
 * Falls back to bundled mock data when the backend is unreachable.
 */
import type { Level } from "./store";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

export type PartOfSpeech =
  | "NOUN"
  | "VERB"
  | "ADJ"
  | "ADV"
  | "NUM"
  | "PRON"
  | "PREP"
  | "CONJ"
  | "INTJ"
  | "PHRASE";

export interface Word {
  id: string;
  lemma: string;
  article?: string | null;
  pos: PartOfSpeech;
  level: Level;
  translation: string;
  plural?: string | null;
  forms?: string | null;
  frequency: number;
  example: string;
  exampleRu?: string | null;
  topic?: string | null;
}

export interface PageData<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // current page index
  size: number;
}

export interface DictStats {
  total: number;
  A1: number;
  A2: number;
  B1: number;
  B2: number;
  C1: number;
  C2: number;
}

export interface SearchParams {
  q?: string;
  level?: Level | "";
  pos?: PartOfSpeech | "";
  topic?: string;
  page?: number;
  size?: number;
}

function qs(params: Record<string, string | number | undefined>): string {
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "" && v !== null) usp.set(k, String(v));
  });
  const s = usp.toString();
  return s ? `?${s}` : "";
}

export async function searchWords(params: SearchParams = {}): Promise<PageData<Word>> {
  try {
    const res = await fetch(`${API_URL}/dictionary${qs(params)}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as PageData<Word>;
  } catch {
    return mockSearch(params);
  }
}

export async function getWord(id: string): Promise<Word | null> {
  try {
    const res = await fetch(`${API_URL}/dictionary/${id}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as Word;
  } catch {
    const all = await loadMock();
    return all.find((w) => w.id === id) ?? null;
  }
}

export async function getStats(): Promise<DictStats> {
  try {
    const res = await fetch(`${API_URL}/dictionary/stats`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as DictStats;
  } catch {
    const all = await loadMock();
    const stats: DictStats = { total: all.length, A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };
    all.forEach((w) => {
      stats[w.level] = (stats[w.level] ?? 0) + 1;
    });
    return stats;
  }
}

export async function randomWords(level?: Level, limit = 10): Promise<Word[]> {
  try {
    const res = await fetch(`${API_URL}/dictionary/random${qs({ level, limit })}`, {
      cache: "no-store"
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as Word[];
  } catch {
    const all = await loadMock();
    const pool = level ? all.filter((w) => w.level === level) : all;
    return [...pool].sort(() => Math.random() - 0.5).slice(0, limit);
  }
}

/* ----------------------------- Mock fallback ----------------------------- */

let mockCache: Word[] | null = null;

async function loadMock(): Promise<Word[]> {
  if (mockCache) return mockCache;
  // Lazy import — only loaded when backend is unreachable
  const data = (await import("./dictionary-mock-data.json")).default as Omit<Word, "id">[];
  mockCache = data.map((w, i) => ({ ...w, id: `mock-${i}` })) as Word[];
  return mockCache;
}

async function mockSearch(p: SearchParams): Promise<PageData<Word>> {
  const all = await loadMock();
  const q = (p.q ?? "").toLowerCase().trim();
  const filtered = all.filter((w) => {
    if (p.level && w.level !== p.level) return false;
    if (p.pos && w.pos !== p.pos) return false;
    if (p.topic && w.topic !== p.topic) return false;
    if (q) {
      return (
        w.lemma.toLowerCase().includes(q) || w.translation.toLowerCase().includes(q)
      );
    }
    return true;
  });
  filtered.sort((a, b) => a.frequency - b.frequency || a.lemma.localeCompare(b.lemma));
  const size = p.size ?? 30;
  const page = p.page ?? 0;
  const start = page * size;
  return {
    content: filtered.slice(start, start + size),
    totalElements: filtered.length,
    totalPages: Math.ceil(filtered.length / size) || 1,
    number: page,
    size
  };
}

/* ----------------------------- UI helpers ----------------------------- */

export const POS_LABELS: Record<PartOfSpeech, { label: string; emoji: string }> = {
  NOUN: { label: "Существительное", emoji: "📦" },
  VERB: { label: "Глагол", emoji: "⚡" },
  ADJ: { label: "Прилагательное", emoji: "🎨" },
  ADV: { label: "Наречие", emoji: "💨" },
  NUM: { label: "Числительное", emoji: "🔢" },
  PRON: { label: "Местоимение", emoji: "👤" },
  PREP: { label: "Предлог", emoji: "🔗" },
  CONJ: { label: "Союз", emoji: "🔀" },
  INTJ: { label: "Междометие", emoji: "💬" },
  PHRASE: { label: "Фраза", emoji: "💡" }
};

export const TOPIC_LABELS: Record<string, { label: string; emoji: string }> = {
  basics: { label: "Базовое", emoji: "🔤" },
  family: { label: "Семья", emoji: "👨‍👩‍👧" },
  people: { label: "Люди", emoji: "🧑" },
  social: { label: "Общение", emoji: "💬" },
  food: { label: "Еда", emoji: "🍎" },
  home: { label: "Дом", emoji: "🏠" },
  work: { label: "Работа", emoji: "💼" },
  education: { label: "Образование", emoji: "🎓" },
  travel: { label: "Путешествия", emoji: "✈️" },
  transport: { label: "Транспорт", emoji: "🚗" },
  shopping: { label: "Покупки", emoji: "🛒" },
  money: { label: "Деньги", emoji: "💰" },
  time: { label: "Время", emoji: "⏰" },
  weather: { label: "Погода", emoji: "☁️" },
  health: { label: "Здоровье", emoji: "🩺" },
  feeling: { label: "Чувства", emoji: "❤️" },
  emotion: { label: "Эмоции", emoji: "😊" },
  color: { label: "Цвета", emoji: "🌈" },
  qualities: { label: "Качества", emoji: "✨" },
  movement: { label: "Движение", emoji: "🚶" },
  sport: { label: "Спорт", emoji: "⚽" },
  leisure: { label: "Досуг", emoji: "🎭" },
  daily: { label: "Быт", emoji: "🕐" },
  general: { label: "Общее", emoji: "📚" },
  modal: { label: "Модальные", emoji: "🎯" },
  communication: { label: "Коммуникация", emoji: "🗣" },
  perception: { label: "Восприятие", emoji: "👀" },
  mental: { label: "Мышление", emoji: "🧠" },
  places: { label: "Места", emoji: "📍" },
  abstract: { label: "Абстрактное", emoji: "💭" },
  society: { label: "Общество", emoji: "👥" },
  environment: { label: "Экология", emoji: "🌍" },
  academic: { label: "Академ.", emoji: "📖" },
  literary: { label: "Литературное", emoji: "📜" }
};

export function levelToPercentile(level: Level, frequency: number): number {
  // Just a UI helper for the "rarity" mini-bar on cards.
  if (frequency <= 0) return 50;
  const max = { A1: 500, A2: 1500, B1: 3000, B2: 6000, C1: 10000, C2: 20000 }[level] ?? 5000;
  return Math.min(100, Math.max(5, Math.round((frequency / max) * 100)));
}
