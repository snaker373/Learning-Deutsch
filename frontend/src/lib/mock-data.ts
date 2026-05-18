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


/* ----------------------------- Word of the Day ----------------------------- */

export const WORDS_OF_DAY: VocabCard[] = [
  { id: "w1", german: "Fernweh", article: "das", translation: "тяга к путешествиям", example: "Ich habe wieder Fernweh nach den Bergen.", level: "B2", mastery: 0 },
  { id: "w2", german: "Sehnsucht", article: "die", translation: "тоска, томление", example: "Sie hatte Sehnsucht nach ihrer Familie.", level: "B1", mastery: 0 },
  { id: "w3", german: "Gemütlichkeit", article: "die", translation: "уют, комфорт", example: "Im Café herrscht eine besondere Gemütlichkeit.", level: "B2", mastery: 0 },
  { id: "w4", german: "Schadenfreude", article: "die", translation: "злорадство", example: "Etwas Schadenfreude konnte er nicht verbergen.", level: "C1", mastery: 0 },
  { id: "w5", german: "Vorfreude", article: "die", translation: "предвкушение", example: "Die Vorfreude auf den Urlaub ist groß.", level: "B1", mastery: 0 },
  { id: "w6", german: "Feierabend", article: "der", translation: "конец рабочего дня", example: "Schönen Feierabend!", level: "A2", mastery: 0 },
  { id: "w7", german: "Geborgenheit", article: "die", translation: "защищённость, тепло", example: "Sie fühlt Geborgenheit zu Hause.", level: "C1", mastery: 0 }
];

/* ----------------------------- Achievements ----------------------------- */

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: "streak" | "speaking" | "vocabulary" | "lessons" | "social" | "secret";
  earned: boolean;
  /** 0..1 progress when not yet earned */
  progress?: number;
  /** human label for the progress, e.g. "5/30 дней" */
  progressLabel?: string;
  /** XP awarded when earned */
  xp: number;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "a1", name: "Erste Schritte", description: "Прошёл первый урок", emoji: "👣", category: "lessons", earned: true, xp: 20, rarity: "common" },
  { id: "a2", name: "Streak 7", description: "7 дней подряд занятий", emoji: "🔥", category: "streak", earned: true, xp: 50, rarity: "common" },
  { id: "a3", name: "Wortschatz 100", description: "Выучил 100 слов", emoji: "📚", category: "vocabulary", earned: true, xp: 100, rarity: "rare" },
  { id: "a4", name: "Erste Worte", description: "Первое сообщение AI", emoji: "💬", category: "speaking", earned: true, xp: 10, rarity: "common" },
  { id: "a5", name: "Streak 30", description: "30 дней подряд", emoji: "🚀", category: "streak", earned: false, progress: 0.23, progressLabel: "7/30 дней", xp: 200, rarity: "epic" },
  { id: "a6", name: "Talker", description: "30 минут разговора с AI", emoji: "🎤", category: "speaking", earned: false, progress: 0.4, progressLabel: "12/30 мин", xp: 75, rarity: "rare" },
  { id: "a7", name: "Grammatik-Profi", description: "Все грамматические тесты", emoji: "🧠", category: "lessons", earned: false, progress: 0.55, progressLabel: "11/20 тестов", xp: 150, rarity: "epic" },
  { id: "a8", name: "Wortschatz 500", description: "Выучил 500 слов", emoji: "🗂", category: "vocabulary", earned: false, progress: 0.25, progressLabel: "124/500 слов", xp: 250, rarity: "epic" },
  { id: "a9", name: "Polyglot", description: "Достигни уровня C1", emoji: "🎓", category: "lessons", earned: false, progress: 0.6, progressLabel: "B1 → C1", xp: 500, rarity: "legendary" },
  { id: "a10", name: "Soziale Eule", description: "Попади в топ-10 лидерборда", emoji: "🦉", category: "social", earned: false, progress: 0.4, progressLabel: "Сейчас #4", xp: 100, rarity: "rare" },
  { id: "a11", name: "Streak 100", description: "100 дней подряд!", emoji: "💯", category: "streak", earned: false, progress: 0.07, progressLabel: "7/100 дней", xp: 1000, rarity: "legendary" },
  { id: "a12", name: "Nachteule", description: "Занятие после полуночи", emoji: "🌙", category: "secret", earned: false, xp: 25, rarity: "rare" }
];

export const RARITY_STYLES: Record<
  Achievement["rarity"],
  { label: string; ring: string; text: string; bg: string }
> = {
  common: {
    label: "Обычный",
    ring: "ring-slate-300/40 dark:ring-white/10",
    text: "text-slate-500",
    bg: "bg-slate-200/40 dark:bg-white/5"
  },
  rare: {
    label: "Редкий",
    ring: "ring-sky-400/50",
    text: "text-sky-500",
    bg: "bg-sky-500/10"
  },
  epic: {
    label: "Эпический",
    ring: "ring-violet-500/60",
    text: "text-violet-500",
    bg: "bg-violet-500/10"
  },
  legendary: {
    label: "Легендарный",
    ring: "ring-amber-400/70",
    text: "text-amber-500",
    bg: "bg-gradient-to-br from-amber-400/20 to-rose-400/20"
  }
};

/* ----------------------------- Listening clips ----------------------------- */

export interface ListeningClip {
  id: string;
  title: string;
  level: Level;
  speaker: string;
  durationSec: number;
  transcript: string;
  translation: string;
  question: {
    prompt: string;
    options: string[];
    correct: number;
    explain: string;
  };
}

export const LISTENING_CLIPS: ListeningClip[] = [
  {
    id: "l1",
    title: "Auf dem Bahnhof",
    level: "A2",
    speaker: "Sabine",
    durationSec: 12,
    transcript:
      "Entschuldigung, von welchem Gleis fährt der Zug nach München? Ich glaube, er fährt um halb drei.",
    translation:
      "Извините, с какой платформы отправляется поезд на Мюнхен? Кажется, он отходит в половине третьего.",
    question: {
      prompt: "Wann fährt der Zug nach München?",
      options: ["Um 14:00", "Um 14:30", "Um 15:00", "Um 15:30"],
      correct: 1,
      explain: "halb drei = 14:30. В немецком 'halb' означает 'половина до следующего часа'."
    }
  },
  {
    id: "l2",
    title: "Im Café",
    level: "A1",
    speaker: "Markus",
    durationSec: 8,
    transcript: "Ich nehme einen Kaffee mit Milch und ein Stück Apfelkuchen, bitte.",
    translation: "Я возьму кофе с молоком и кусок яблочного пирога, пожалуйста.",
    question: {
      prompt: "Was bestellt der Mann?",
      options: [
        "Tee und Käsekuchen",
        "Kaffee und Apfelkuchen",
        "Wasser und Schokolade",
        "Kaffee schwarz, ohne Kuchen"
      ],
      correct: 1,
      explain: "Kaffee mit Milch + Apfelkuchen — кофе с молоком и яблочный пирог."
    }
  },
  {
    id: "l3",
    title: "Wohnung mieten",
    level: "B1",
    speaker: "Jana",
    durationSec: 18,
    transcript:
      "Die Wohnung hat zwei Zimmer, Küche und Bad. Sie kostet 850 Euro warm. Sie können sie nächste Woche besichtigen.",
    translation:
      "В квартире две комнаты, кухня и ванная. Стоит 850 евро со всеми коммуналками. Можете посмотреть на следующей неделе.",
    question: {
      prompt: "Was bedeutet 'warm' beim Mietpreis?",
      options: [
        "Mit Heizung im Winter",
        "Inklusive Nebenkosten",
        "Möbliert",
        "Mit warmem Wasser"
      ],
      correct: 1,
      explain: "Warmmiete = аренда с включёнными коммунальными расходами (отопление, вода, мусор)."
    }
  },
  {
    id: "l4",
    title: "Beim Arzt",
    level: "B1",
    speaker: "Dr. Weber",
    durationSec: 15,
    transcript:
      "Sie sollten viel Wasser trinken, sich ausruhen und diese Tabletten dreimal täglich nach dem Essen nehmen.",
    translation:
      "Вам следует много пить, отдыхать и принимать эти таблетки три раза в день после еды.",
    question: {
      prompt: "Wie oft soll der Patient die Tabletten nehmen?",
      options: ["Einmal täglich", "Zweimal täglich", "Dreimal täglich", "Bei Bedarf"],
      correct: 2,
      explain: "dreimal täglich = три раза в день."
    }
  }
];

/* ----------------------------- Placement test ----------------------------- */

export interface PlacementQuestion {
  id: string;
  level: Level;
  prompt: string;
  options: string[];
  correct: number;
  explain: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "p1",
    level: "A1",
    prompt: "Ich ___ Anna. Wie heißt du?",
    options: ["bin", "bist", "ist", "sind"],
    correct: 0,
    explain: "ich bin — глагол sein в 1-м лице ед.ч."
  },
  {
    id: "p2",
    level: "A1",
    prompt: "___ Buch ist sehr interessant.",
    options: ["Der", "Die", "Das", "Den"],
    correct: 2,
    explain: "Buch — среднего рода, артикль das."
  },
  {
    id: "p3",
    level: "A2",
    prompt: "Gestern ___ ich ins Kino gegangen.",
    options: ["habe", "bin", "war", "hatte"],
    correct: 1,
    explain: "gehen — глагол движения, Perfekt с sein: ich bin gegangen."
  },
  {
    id: "p4",
    level: "A2",
    prompt: "Wenn das Wetter schön ___, gehen wir spazieren.",
    options: ["ist", "sei", "wäre", "war"],
    correct: 0,
    explain: "В реальном условии (Konditional I) — Indikativ Präsens."
  },
  {
    id: "p5",
    level: "B1",
    prompt: "Ich würde gerne nach Berlin fahren, wenn ich Zeit ___.",
    options: ["habe", "hatte", "hätte", "haben würde"],
    correct: 2,
    explain: "Konjunktiv II — нереальное условие: hätte."
  },
  {
    id: "p6",
    level: "B1",
    prompt: "Der Kuchen, ___ ich gestern gebacken habe, schmeckt lecker.",
    options: ["der", "den", "dem", "das"],
    correct: 1,
    explain: "Относительное местоимение в Akkusativ м.р. — den."
  },
  {
    id: "p7",
    level: "B2",
    prompt: "Das Haus ___ letztes Jahr renoviert.",
    options: ["hat", "wurde", "ist", "war"],
    correct: 1,
    explain: "Passiv Präteritum — wurde + Partizip II."
  },
  {
    id: "p8",
    level: "B2",
    prompt: "Sie behauptete, sie ___ den Schlüssel verloren.",
    options: ["hat", "habe", "hätte", "hatte"],
    correct: 1,
    explain: "Indirekte Rede — Konjunktiv I: sie habe."
  },
  {
    id: "p9",
    level: "C1",
    prompt: "___ der schwierigen Lage entschied er sich für das Projekt.",
    options: ["Wegen", "Trotz", "Während", "Anstatt"],
    correct: 1,
    explain: "Trotz + Genitiv — несмотря на сложную ситуацию."
  },
  {
    id: "p10",
    level: "C1",
    prompt: "Die Maßnahmen sind ___ effizient ___ kostengünstig.",
    options: ["sowohl ... als auch", "entweder ... oder", "weder ... noch", "nicht nur ... sondern"],
    correct: 0,
    explain: "sowohl A als auch B — и А, и Б."
  }
];

/* ----------------------------- Chat helpers ----------------------------- */

export const SLASH_COMMANDS = [
  { cmd: "/translate", description: "Перевести моё сообщение", arg: "<текст>" },
  { cmd: "/grammar", description: "Объяснить грамматику", arg: "<тема>" },
  { cmd: "/correct", description: "Исправить мой текст", arg: "<текст>" },
  { cmd: "/quiz", description: "Дай мне мини-квиз", arg: "" },
  { cmd: "/topic", description: "Сменить тему разговора", arg: "<тема>" },
  { cmd: "/easier", description: "Объясни проще", arg: "" },
  { cmd: "/harder", description: "Сложнее, пожалуйста", arg: "" }
];

export const SUGGESTED_REPLIES: Record<string, string[]> = {
  free: [
    "Wie war dein Tag?",
    "Erzähl mir etwas über Deutschland.",
    "Was hast du gestern gemacht?",
    "Welches Buch liest du gerade?"
  ],
  shop: [
    "Was kostet ein Kilo Äpfel?",
    "Haben Sie das in einer anderen Größe?",
    "Wo finde ich die Milch?",
    "Ich nehme das, danke."
  ],
  interview: [
    "Erzählen Sie mir bitte von sich.",
    "Was sind Ihre Stärken?",
    "Warum möchten Sie hier arbeiten?",
    "Wo sehen Sie sich in fünf Jahren?"
  ],
  doctor: [
    "Ich habe seit drei Tagen Halsschmerzen.",
    "Mir ist schwindelig.",
    "Brauche ich ein Rezept?",
    "Wann sollte ich wiederkommen?"
  ],
  university: [
    "Wann beginnt das Semester?",
    "Wie melde ich mich für den Kurs an?",
    "Wo ist die Bibliothek?",
    "Können Sie mir die Aufgabe erklären?"
  ],
  rent: [
    "Ist die Wohnung noch frei?",
    "Wie hoch ist die Kaution?",
    "Sind Haustiere erlaubt?",
    "Wann kann ich die Wohnung besichtigen?"
  ],
  dating: [
    "Wie verbringst du gerne deine Freizeit?",
    "Was machst du beruflich?",
    "Magst du Reisen?",
    "Sollen wir uns nochmal treffen?"
  ],
  travel: [
    "Wie komme ich zum Hauptbahnhof?",
    "Haben Sie ein Zimmer frei?",
    "Was empfehlen Sie zu besichtigen?",
    "Gibt es eine Tageskarte?"
  ]
};

export const STATS = {
  activeLearners: 12_840,
  aiMessages: 3_450_000,
  wordsLearned: 1_240_000,
  countries: 87
};

export const TESTIMONIALS = [
  {
    name: "Anna",
    level: "B2" as Level,
    text: "За 3 месяца перешла с A2 на B1 — впервые свободно поговорила с немцем в Мюнхене.",
    emoji: "🇩🇪"
  },
  {
    name: "Maxim",
    level: "B1" as Level,
    text: "AI исправляет именно то, что я не замечаю. Это лучше, чем учитель — он всегда доступен.",
    emoji: "💼"
  },
  {
    name: "Lena",
    level: "C1" as Level,
    text: "Сценарии — топ. Перед собеседованием 10 раз прогнала диалог с AI и получила оффер.",
    emoji: "🎯"
  },
  {
    name: "Tom",
    level: "A2" as Level,
    text: "Раньше боялся говорить. AI не критикует — и я наконец-то открыл рот по-немецки.",
    emoji: "😅"
  }
];

export const FAQ = [
  {
    q: "Это бесплатно?",
    a: "Да, базовый доступ к AI-чату, урокам и словарю — бесплатно. Без рекламы и без карты при регистрации."
  },
  {
    q: "Какой уровень мне нужен, чтобы начать?",
    a: "Любой — от полного нуля до C1. AI определит твой уровень в первом разговоре или через короткий тест."
  },
  {
    q: "AI правда понимает по-немецки?",
    a: "Да. Под капотом — современная модель GPT, специально промптованная как преподаватель. Она исправляет, объясняет и адаптирует уровень."
  },
  {
    q: "Мне нужен микрофон?",
    a: "Не обязательно. Можно учиться только текстом. Но Speaking Mode — самый быстрый способ научиться говорить."
  },
  {
    q: "Сколько занимать в день?",
    a: "Достаточно 10–15 минут в день. Главное — регулярность: streak важнее длительности."
  }
];
