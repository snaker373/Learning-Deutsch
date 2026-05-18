/**
 * Exam API client + types.
 *
 * Backend is at /api/exams/** (public — no auth required).
 * In dev / demo without a backend, the listing falls back to a bundled
 * sanitized snapshot so the UI is always navigable; taking & grading an
 * exam, however, requires the backend (the correct answers live there).
 */

export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type ItemKind =
  | "MCQ"
  | "TRUE_FALSE"
  | "CLOZE"
  | "MATCH"
  | "SHORT_ANSWER"
  | "WRITING"
  | "SPEAKING";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

/* ============================================================ */
/*  Listing                                                      */
/* ============================================================ */

export interface SectionSummary {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  maxScore: number;
  itemCount: number;
}

export interface ExamSummary {
  id: string;
  code: string;
  level: Level;
  title: string;
  description: string;
  style: string;
  durationMinutes: number;
  passingPercent: number;
  sections: SectionSummary[];
}

/* ============================================================ */
/*  Take page                                                    */
/* ============================================================ */

/** A single test item, sanitized: no correctIndex, no rubric. */
export interface SafeItem {
  id: string;
  kind: ItemKind;
  context?: string;
  /** If set, reuse the `context` of the item with this id — saves duplication. */
  sharedContextId?: string;
  /** Listening prompt — the German text we synthesize via Web Speech API. */
  audioText?: string;
  maxPlays?: number;
  prompt?: string;
  instruction?: string;
  options?: string[];
  matchSources?: string[];
  matchTargets?: string[];
  minWords?: number;
  maxWords?: number;
  speakingSeconds?: number;
  points: number;
}

export interface SafeSection {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  maxScore: number;
  minScore?: number;
  items: SafeItem[];
}

export interface ExamForTaking {
  id: string;
  code: string;
  level: Level;
  title: string;
  description: string;
  style: string;
  durationMinutes: number;
  passingPercent: number;
  rules: string[];
  sections: SafeSection[];
}

/* ============================================================ */
/*  Submission & result                                          */
/* ============================================================ */

/**
 * The serialized answer for a single item:
 *   - MCQ / TRUE_FALSE        → number  (option index)
 *   - CLOZE / SHORT_ANSWER    → string
 *   - WRITING / SPEAKING      → string  (full text / STT transcript)
 *   - MATCH                   → number[] (target-index per source position)
 */
export type AnswerValue = number | string | (number | null)[] | null;

export interface Submission {
  examId: string;
  /** Map keyed by item.id. */
  answers: Record<string, AnswerValue>;
  durationSec: number;
}

export interface ItemResult {
  id: string;
  kind: ItemKind;
  points: number;
  maxPoints: number;
  correct: boolean;
  userAnswer?: string;
  correctAnswer?: string;
  feedback?: string;
}

export interface SectionResult {
  id: string;
  name: string;
  score: number;
  maxScore: number;
  percent: number;
  passed: boolean;
  items: ItemResult[];
}

export interface AttemptResult {
  id?: string;
  examId: string;
  examTitle: string;
  examLevel: Level;
  score: number;
  maxScore: number;
  percent: number;
  passingPercent: number;
  passed: boolean;
  durationSec: number;
  sections: SectionResult[];
  overallFeedback?: string;
}

/* ============================================================ */
/*  HTTP                                                         */
/* ============================================================ */

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function listExams(): Promise<ExamSummary[]> {
  try {
    return await request<ExamSummary[]>("/exams");
  } catch {
    return loadMockSummaries();
  }
}

export async function getExamForTaking(idOrCode: string): Promise<ExamForTaking> {
  // No fallback here: the take page needs item ids that exist on the server,
  // otherwise the grade endpoint won't recognize answers.
  return request<ExamForTaking>(`/exams/${encodeURIComponent(idOrCode)}`);
}

export async function gradeExam(
  idOrCode: string,
  submission: Submission
): Promise<AttemptResult> {
  return request<AttemptResult>(`/exams/${encodeURIComponent(idOrCode)}/grade`, {
    method: "POST",
    body: JSON.stringify(submission)
  });
}

export async function getAttemptResult(attemptId: string): Promise<AttemptResult> {
  return request<AttemptResult>(`/exams/result/${encodeURIComponent(attemptId)}`);
}

/* ============================================================ */
/*  Local mock for the listing page                              */
/* ============================================================ */

/**
 * Loads bundled exam JSON (the same files the backend seeds from)
 * and computes ExamSummary objects for the listing page when the
 * backend is unreachable.
 *
 * The take/grade flow still requires the backend.
 */
async function loadMockSummaries(): Promise<ExamSummary[]> {
  const files = [
    "a2-everyday",
    "b1-zertifikat",
    "b2-beruf",
    "c1-hochschule",
    "dtz-integration"
  ];
  const summaries: ExamSummary[] = [];
  for (const f of files) {
    try {
      const mod = await import(`./exam-mocks/${f}.json`);
      const data: any = (mod as any).default ?? mod;
      summaries.push({
        id: data.code,
        code: data.code,
        level: data.level,
        title: data.title,
        description: data.description,
        style: data.style,
        durationMinutes: data.durationMinutes,
        passingPercent: data.passingPercent,
        sections: (data.sections ?? []).map((s: any) => ({
          id: s.id,
          name: s.name,
          description: s.description,
          durationMinutes: s.durationMinutes,
          maxScore: s.maxScore,
          itemCount: (s.items ?? []).length
        }))
      });
    } catch {
      /* skip if the mock file isn't bundled */
    }
  }
  // Sort by level then title, mirroring backend order.
  const order: Record<string, number> = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };
  summaries.sort(
    (a, b) =>
      (order[a.level] ?? 99) - (order[b.level] ?? 99) ||
      a.title.localeCompare(b.title)
  );
  return summaries;
}

/* ============================================================ */
/*  Helpers                                                      */
/* ============================================================ */

/** "1ч 25м" given total minutes. */
export function formatDuration(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes} мин`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m === 0 ? `${h}ч` : `${h}ч ${m}м`;
}

/** "07:42" given seconds. Useful for the timer. */
export function formatTimer(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

/** Normalized German comparison helper, mirroring the backend logic. */
export function normalizeAnswer(s: string): string {
  if (!s) return "";
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip combining marks
    .replace(/ß/g, "ss")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Localized German names per section name. */
export const SECTION_META: Record<
  string,
  { ru: string; emoji: string; tone: string }
> = {
  Lesen:     { ru: "Чтение",      emoji: "📖", tone: "text-level-b1" },
  Hören:     { ru: "Аудирование", emoji: "🎧", tone: "text-level-b2" },
  Schreiben: { ru: "Письмо",      emoji: "✍️", tone: "text-level-c1" },
  Sprechen:  { ru: "Говорение",   emoji: "🎤", tone: "text-level-c2" }
};

export function sectionMeta(name: string) {
  return (
    SECTION_META[name] ?? { ru: name, emoji: "📝", tone: "text-marigold-500" }
  );
}

/** Slug → friendly style label. */
export const STYLE_LABELS: Record<string, string> = {
  "telc-style": "telc-style",
  "dtz-style":  "DTZ-style"
};

/** Keys used by the take page to persist progress in localStorage. */
export const STORAGE_KEY = (examCode: string) => `ld_exam_attempt_${examCode}`;

/** Aggregate the value-storage shape into a summary count. */
export function countAnswered(answers: Record<string, AnswerValue>): number {
  let n = 0;
  for (const v of Object.values(answers)) {
    if (v === null || v === undefined) continue;
    if (typeof v === "string") {
      if (v.trim().length > 0) n++;
    } else if (typeof v === "number") {
      n++;
    } else if (Array.isArray(v)) {
      if (v.some((x) => x !== null && x !== undefined)) n++;
    }
  }
  return n;
}
