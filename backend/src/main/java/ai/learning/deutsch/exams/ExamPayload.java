package ai.learning.deutsch.exams;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

/**
 * Typed, JSON-serialized exam structure.
 *
 * Sections share a common {@link Section} envelope and contain typed items.
 * The grading rules live with the items themselves (correct option index,
 * reference answer, scoring weight, rubric prompt) so a single grading service
 * can handle all four exams.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ExamPayload(
        String  level,
        String  style,
        String  title,
        String  description,
        int     durationMinutes,
        int     passingPercent,
        /** Free-form rules shown on the intro screen, e.g. "Без подсказок", "Назад вернуться нельзя". */
        List<String> rules,
        List<Section> sections
) {
    /**
     * One exam section, e.g. Lesen / Hören / Schreiben / Sprechen.
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Section(
            /** Stable id within the exam, e.g. "lesen-1". */
            String id,
            /** "Lesen", "Hören", "Schreiben", "Sprechen" — German for clarity. */
            String name,
            /** Short Russian description shown to the student. */
            String description,
            /** Section duration in minutes. */
            int durationMinutes,
            /** Maximum points for this section (sum of item points). */
            int maxScore,
            /** Min points required to count as "passed for this section" (informational). */
            Integer minScore,
            /** Order matters — items render and grade in this order. */
            List<Item> items
    ) {}

    /**
     * A single graded task. Different `kind` values use different fields:
     *
     *  • MCQ            — multiple choice with one correct answer
     *  • TRUE_FALSE     — Richtig / Falsch
     *  • CLOZE          — fill-the-gap, single text answer (case/space-insensitive)
     *  • MATCH          — pair K options to V slots (correctMatches: ["A","C","B"…])
     *  • SHORT_ANSWER   — short typed answer, AI grades equivalence
     *  • WRITING        — long-form essay, AI grades by rubric
     *  • SPEAKING       — recorded text from speech-to-text, AI grades by rubric
     *
     * For listening items, `audioText` is the German text we synthesize via
     * Web Speech API on the client (avoids hosting audio files).
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Item(
            String id,
            String kind,
            /** Section context (reading passage, audio script). May be shared between items via `sharedContextId`. */
            String context,
            /** Reference to a previous item's context — saves duplication for multi-question passages. */
            String sharedContextId,
            /** German audio text to be synthesized client-side. */
            String audioText,
            /** Recommended max plays for listening clips (telc usually 1–2). */
            Integer maxPlays,
            /** The actual question. */
            String prompt,
            /** Russian instruction shown above the question. */
            String instruction,
            /** Options for MCQ / TRUE_FALSE. */
            List<String> options,
            /** Index of correct option for MCQ; 0 = Richtig, 1 = Falsch for TRUE_FALSE. */
            Integer correctIndex,
            /** Acceptable answers for CLOZE / SHORT_ANSWER (compared lowercased + trimmed). */
            List<String> acceptableAnswers,
            /** Sources for MATCH (left side). */
            List<String> matchSources,
            /** Targets for MATCH (right side). */
            List<String> matchTargets,
            /** Correct mapping: position N in matchSources should match matchTargets[correctMatches[N]]. */
            List<Integer> correctMatches,
            /** Minimum word count for WRITING. */
            Integer minWords,
            /** Maximum recommended word count for WRITING. */
            Integer maxWords,
            /** Suggested speaking duration for SPEAKING items, seconds. */
            Integer speakingSeconds,
            /** Rubric criteria the AI grades against (for WRITING / SPEAKING). */
            List<String> rubric,
            /** Points earned if fully correct. Defaults to 1 if null. */
            Integer points
    ) {}
}
