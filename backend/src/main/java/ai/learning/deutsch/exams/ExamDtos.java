package ai.learning.deutsch.exams;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.Map;

public class ExamDtos {

    /** Listing card — never includes correct answers. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ExamSummary(
            String id,
            String code,
            String level,
            String title,
            String description,
            String style,
            int    durationMinutes,
            int    passingPercent,
            List<SectionSummary> sections
    ) {}

    public record SectionSummary(
            String id,
            String name,
            String description,
            int    durationMinutes,
            int    maxScore,
            int    itemCount
    ) {}

    /**
     * Sanitized exam payload for the take page.
     * Strips correctIndex / acceptableAnswers / correctMatches / rubric so the
     * client cannot cheat by reading the JSON.
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ExamForTaking(
            String id,
            String code,
            String level,
            String title,
            String description,
            String style,
            int    durationMinutes,
            int    passingPercent,
            List<String> rules,
            List<SafeSection> sections
    ) {}

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record SafeSection(
            String id,
            String name,
            String description,
            int    durationMinutes,
            int    maxScore,
            Integer minScore,
            List<SafeItem> items
    ) {}

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record SafeItem(
            String id,
            String kind,
            String context,
            String sharedContextId,
            String audioText,
            Integer maxPlays,
            String prompt,
            String instruction,
            List<String> options,
            List<String> matchSources,
            List<String> matchTargets,
            Integer minWords,
            Integer maxWords,
            Integer speakingSeconds,
            Integer points
    ) {}

    /* ----------------------------- Submission ----------------------------- */

    /**
     * The user's answers, keyed by item id.
     * Value is one of:
     *   - Integer (MCQ index, TRUE_FALSE index)
     *   - String  (CLOZE, SHORT_ANSWER, WRITING, SPEAKING transcript)
     *   - List<Integer> (MATCH — position N → target index)
     */
    public record Submission(
            @NotBlank String examId,
            @NotNull  Map<String, Object> answers,
            int durationSec
    ) {}

    /* ----------------------------- Results ----------------------------- */

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record AttemptResult(
            String id,
            String examId,
            String examTitle,
            String examLevel,
            int    score,
            int    maxScore,
            int    percent,
            int    passingPercent,
            boolean passed,
            int    durationSec,
            List<SectionResult> sections,
            String overallFeedback
    ) {}

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record SectionResult(
            String id,
            String name,
            int    score,
            int    maxScore,
            int    percent,
            boolean passed,
            List<ItemResult> items
    ) {}

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ItemResult(
            String  id,
            String  kind,
            int     points,
            int     maxPoints,
            boolean correct,
            /** What the user submitted, normalized for display. */
            String  userAnswer,
            /** What the correct answer was (only included on result page). */
            String  correctAnswer,
            /** AI feedback for open-ended items (WRITING / SPEAKING / SHORT_ANSWER). */
            String  feedback
    ) {}
}
