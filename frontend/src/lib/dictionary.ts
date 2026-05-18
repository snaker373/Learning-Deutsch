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
  basics:        { label: "Базовое",       emoji: "🔤" },
  family:        { label: "Семья",         emoji: "👨‍👩‍👧" },
  people:        { label: "Люди",          emoji: "🧑" },
  social:        { label: "Общение",       emoji: "💬" },
  food:          { label: "Еда",           emoji: "🍎" },
  home:          { label: "Дом",           emoji: "🏠" },
  work:          { label: "Работа",        emoji: "💼" },
  education:     { label: "Образование",   emoji: "🎓" },
  travel:        { label: "Путешествия",   emoji: "✈️" },
  transport:     { label: "Транспорт",     emoji: "🚗" },
  shopping:      { label: "Покупки",       emoji: "🛒" },
  money:         { label: "Деньги",        emoji: "💰" },
  time:          { label: "Время",         emoji: "⏰" },
  numbers:       { label: "Числа",         emoji: "🔢" },
  weather:       { label: "Погода",        emoji: "☁️" },
  health:        { label: "Здоровье",      emoji: "🩺" },
  body:          { label: "Тело",          emoji: "🫀" },
  clothing:      { label: "Одежда",        emoji: "👕" },
  feeling:       { label: "Чувства",       emoji: "❤️" },
  emotion:       { label: "Эмоции",        emoji: "😊" },
  color:         { label: "Цвета",         emoji: "🌈" },
  qualities:     { label: "Качества",      emoji: "✨" },
  movement:      { label: "Движение",      emoji: "🚶" },
  sport:         { label: "Спорт",         emoji: "⚽" },
  leisure:       { label: "Досуг",         emoji: "🎭" },
  daily:         { label: "Быт",           emoji: "🕐" },
  nature:        { label: "Природа",       emoji: "🌳" },
  tech:          { label: "Технологии",    emoji: "💻" },
  general:       { label: "Общее",         emoji: "📚" },
  modal:         { label: "Модальные",     emoji: "🎯" },
  communication: { label: "Коммуникация",  emoji: "🗣" },
  perception:    { label: "Восприятие",    emoji: "👀" },
  mental:        { label: "Мышление",      emoji: "🧠" },
  places:        { label: "Места",         emoji: "📍" },
  abstract:      { label: "Абстрактное",   emoji: "💭" },
  society:       { label: "Общество",      emoji: "👥" },
  environment:   { label: "Экология",      emoji: "🌍" },
  academic:      { label: "Академ.",       emoji: "📖" },
  literary:      { label: "Литературное",  emoji: "📜" }
};

/** Top-level groups that bundle related topics into themed collections. */
export interface TopicGroup {
  id: string;
  title: string;
  description: string;
  emoji: string;
  /** Tailwind gradient classes for the group card */
  gradient: string;
  topics: string[];
}

export const TOPIC_GROUPS: TopicGroup[] = [
  {
    id: "everyday-life",
    title: "Повседневная жизнь",
    description: "Базовые слова, которые пригодятся каждый день",
    emoji: "🌅",
    gradient: "from-amber-400 to-rose-500",
    topics: ["basics", "daily", "time", "numbers", "color", "qualities"]
  },
  {
    id: "people-society",
    title: "Люди и общение",
    description: "Семья, друзья, общество",
    emoji: "👨‍👩‍👧",
    gradient: "from-rose-400 to-pink-500",
    topics: ["family", "people", "social", "communication", "society"]
  },
  {
    id: "feelings",
    title: "Чувства и характер",
    description: "Эмоции, состояния, личные качества",
    emoji: "❤️",
    gradient: "from-pink-500 to-fuchsia-500",
    topics: ["feeling", "emotion", "perception", "mental"]
  },
  {
    id: "food-drink",
    title: "Еда и напитки",
    description: "Продукты, блюда, ресторан",
    emoji: "🍕",
    gradient: "from-orange-400 to-amber-500",
    topics: ["food"]
  },
  {
    id: "home-things",
    title: "Дом и быт",
    description: "Жильё, мебель, одежда",
    emoji: "🏡",
    gradient: "from-emerald-400 to-teal-500",
    topics: ["home", "clothing", "shopping"]
  },
  {
    id: "body-health",
    title: "Тело и здоровье",
    description: "Анатомия, болезни, врач",
    emoji: "🩺",
    gradient: "from-red-400 to-rose-500",
    topics: ["body", "health"]
  },
  {
    id: "work-money",
    title: "Работа и деньги",
    description: "Профессии, бизнес, финансы",
    emoji: "💼",
    gradient: "from-slate-500 to-zinc-600",
    topics: ["work", "money"]
  },
  {
    id: "education",
    title: "Образование",
    description: "Школа, университет, наука",
    emoji: "🎓",
    gradient: "from-indigo-500 to-violet-500",
    topics: ["education", "academic"]
  },
  {
    id: "travel-places",
    title: "Путешествия и места",
    description: "Транспорт, страны, города",
    emoji: "✈️",
    gradient: "from-sky-400 to-blue-500",
    topics: ["travel", "transport", "places"]
  },
  {
    id: "nature-weather",
    title: "Природа и погода",
    description: "Животные, растения, климат",
    emoji: "🌳",
    gradient: "from-green-400 to-emerald-500",
    topics: ["nature", "weather", "environment"]
  },
  {
    id: "leisure-sport",
    title: "Досуг и спорт",
    description: "Хобби, развлечения, активности",
    emoji: "⚽",
    gradient: "from-cyan-400 to-blue-500",
    topics: ["leisure", "sport", "movement"]
  },
  {
    id: "tech",
    title: "Технологии",
    description: "Интернет, гаджеты, цифровой мир",
    emoji: "💻",
    gradient: "from-violet-500 to-purple-600",
    topics: ["tech"]
  },
  {
    id: "abstract-advanced",
    title: "Абстрактное и B2-C2",
    description: "Идеи, академический язык, литературное",
    emoji: "💭",
    gradient: "from-fuchsia-500 to-purple-600",
    topics: ["abstract", "literary", "general", "modal"]
  }
];

export function levelToPercentile(level: Level, frequency: number): number {
  // Just a UI helper for the "rarity" mini-bar on cards.
  if (frequency <= 0) return 50;
  const max = { A1: 500, A2: 1500, B1: 3000, B2: 6000, C1: 10000, C2: 20000 }[level] ?? 5000;
  return Math.min(100, Math.max(5, Math.round((frequency / max) * 100)));
}
