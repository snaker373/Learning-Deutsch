import type { Level } from "./store";

export const LEVELS: { code: Level; title: string; description: string }[] = [
  { code: "A1", title: "Beginner", description: "Basic phrases, intros, everyday questions" },
  { code: "A2", title: "Elementary", description: "Routine tasks, simple direct exchanges" },
  { code: "B1", title: "Intermediate", description: "Familiar topics, opinions, plans" },
  { code: "B2", title: "Upper-Intermediate", description: "Complex texts, fluent interaction" },
  { code: "C1", title: "Advanced", description: "Spontaneous, professional, academic" },
  { code: "C2", title: "Mastery", description: "Near-native precision and nuance" }
];

export const SCENARIOS = [
  { id: "free", title: "Свободный чат", emoji: "💬", description: "Поговори с AI на любую тему" },
  { id: "shop", title: "В магазине", emoji: "🛒", description: "Купи продукты, спроси цену" },
  { id: "interview", title: "Собеседование", emoji: "💼", description: "Расскажи о себе работодателю" },
  { id: "doctor", title: "У врача", emoji: "🩺", description: "Опиши симптомы по-немецки" },
  { id: "university", title: "В университете", emoji: "🎓", description: "Запишись на курс, поговори с профессором" },
  { id: "rent", title: "Аренда квартиры", emoji: "🏠", description: "Позвони арендодателю" },
  { id: "dating", title: "Знакомства", emoji: "💘", description: "Расскажи о себе на свидании" },
  { id: "travel", title: "Путешествия", emoji: "✈️", description: "Спроси дорогу, забронируй отель" }
];

export interface Lesson {
  id: string;
  level: Level;
  title: string;
  description: string;
  duration: number;
  category: "grammar" | "vocabulary" | "speaking" | "listening";
  xp: number;
}

export const LESSONS: Lesson[] = [
  { id: "a1-1", level: "A1", title: "Begrüßung & Vorstellung", description: "Hallo, ich heiße…", duration: 8, category: "speaking", xp: 20 },
  { id: "a1-2", level: "A1", title: "Verben konjugieren: sein, haben", description: "ich bin, du hast…", duration: 12, category: "grammar", xp: 25 },
  { id: "a1-3", level: "A1", title: "Zahlen 1–100", description: "eins, zwei, drei…", duration: 10, category: "vocabulary", xp: 20 },
  { id: "a2-1", level: "A2", title: "Perfekt mit haben/sein", description: "Ich habe gegessen…", duration: 14, category: "grammar", xp: 30 },
  { id: "a2-2", level: "A2", title: "Im Restaurant", description: "Order food in German", duration: 10, category: "speaking", xp: 25 },
  { id: "b1-1", level: "B1", title: "Konjunktiv II", description: "Ich würde gerne…", duration: 18, category: "grammar", xp: 40 },
  { id: "b1-2", level: "B1", title: "Reisen & Urlaub", description: "Travel vocabulary", duration: 12, category: "vocabulary", xp: 30 },
  { id: "b2-1", level: "B2", title: "Passiv", description: "Es wird gemacht.", duration: 20, category: "grammar", xp: 45 },
  { id: "c1-1", level: "C1", title: "Nominalstil & Verbalstil", description: "Academic register", duration: 22, category: "grammar", xp: 60 }
];

export interface VocabCard {
  id: string;
  german: string;
  article?: "der" | "die" | "das";
  translation: string;
  example: string;
  level: Level;
  mastery: number;
}

export const VOCAB: VocabCard[] = [
  { id: "v1", german: "Schule", article: "die", translation: "школа", example: "Ich gehe in die Schule.", level: "A1", mastery: 80 },
  { id: "v2", german: "Buch", article: "das", translation: "книга", example: "Das Buch ist neu.", level: "A1", mastery: 60 },
  { id: "v3", german: "Hund", article: "der", translation: "собака", example: "Der Hund bellt.", level: "A1", mastery: 100 },
  { id: "v4", german: "verstehen", translation: "понимать", example: "Ich verstehe dich.", level: "A1", mastery: 50 },
  { id: "v5", german: "Erfahrung", article: "die", translation: "опыт", example: "Ich habe viel Erfahrung.", level: "B1", mastery: 30 },
  { id: "v6", german: "Bewerbung", article: "die", translation: "заявление о приёме на работу", example: "Meine Bewerbung ist fertig.", level: "B1", mastery: 20 },
  { id: "v7", german: "nachhaltig", translation: "устойчивый, экологичный", example: "Wir leben nachhaltig.", level: "B2", mastery: 10 },
  { id: "v8", german: "Verantwortung", article: "die", translation: "ответственность", example: "Ich übernehme Verantwortung.", level: "B2", mastery: 0 }
];

export const PROGRESS_DATA = [
  { day: "Mon", xp: 120 },
  { day: "Tue", xp: 200 },
  { day: "Wed", xp: 80 },
  { day: "Thu", xp: 260 },
  { day: "Fri", xp: 180 },
  { day: "Sat", xp: 320 },
  { day: "Sun", xp: 240 }
];

export const BADGES = [
  { id: "b1", name: "Erste Schritte", emoji: "👣", description: "Прошёл первый урок", earned: true },
  { id: "b2", name: "Streak 7", emoji: "🔥", description: "7 дней подряд", earned: true },
  { id: "b3", name: "Wortschatz 100", emoji: "📚", description: "Выучил 100 слов", earned: true },
  { id: "b4", name: "Talker", emoji: "🎤", description: "30 минут разговора", earned: false },
  { id: "b5", name: "Grammatik-Profi", emoji: "🧠", description: "Все грамматические тесты", earned: false },
  { id: "b6", name: "Streak 30", emoji: "🚀", description: "30 дней подряд", earned: false }
];

export const LEADERBOARD = [
  { rank: 1, name: "Anna B.", xp: 9820, level: "C1" as Level },
  { rank: 2, name: "Max K.", xp: 8410, level: "B2" as Level },
  { rank: 3, name: "Lena F.", xp: 7250, level: "B2" as Level },
  { rank: 4, name: "Du", xp: 6120, level: "B1" as Level, isYou: true },
  { rank: 5, name: "Tom W.", xp: 5640, level: "B1" as Level },
  { rank: 6, name: "Sofia P.", xp: 4980, level: "A2" as Level }
];

export const DAILY_CHALLENGES = [
  { id: "d1", title: "Поговори с AI 10 минут", reward: 50, done: false },
  { id: "d2", title: "Выучи 5 новых слов", reward: 30, done: true },
  { id: "d3", title: "Пройди один урок", reward: 40, done: false }
];
