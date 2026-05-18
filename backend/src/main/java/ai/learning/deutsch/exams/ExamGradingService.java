package ai.learning.deutsch.exams;

import ai.learning.deutsch.exams.ExamDtos.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;

/**
 * Grades a submission against an {@link ExamPayload}.
 *
 * Closed-ended items (MCQ / TRUE_FALSE / CLOZE / MATCH) are graded
 * deterministically. Open-ended items (SHORT_ANSWER / WRITING / SPEAKING)
 * are graded by GPT against a rubric, with a graceful local fallback when
 * no OPENAI_API_KEY is set so the demo always works.
 */
@Service
public class ExamGradingService {

    private static final Logger log = LoggerFactory.getLogger(ExamGradingService.class);

    @Value("${app.openai.api-key:}")
    private String apiKey;

    @Value("${app.openai.model:gpt-4o-mini}")
    private String model;

    private final ObjectMapper mapper;
    private final RestClient client = RestClient.builder()
            .baseUrl("https://api.openai.com/v1")
            .build();

    public ExamGradingService(ObjectMapper mapper) {
        this.mapper = mapper;
    }

    /* ============================================================== */
    /*  Sanitize — strip correct answers before sending to client     */
    /* ============================================================== */

    public ExamForTaking sanitize(Exam exam, ExamPayload payload) {
        List<SafeSection> safeSections = payload.sections().stream()
                .map(s -> new SafeSection(
                        s.id(),
                        s.name(),
                        s.description(),
                        s.durationMinutes(),
                        s.maxScore(),
                        s.minScore(),
                        s.items() == null ? List.of()
                                : s.items().stream().map(this::sanitizeItem).toList()
                ))
                .toList();

        return new ExamForTaking(
                exam.getId().toString(),
                exam.getCode(),
                exam.getLevel(),
                payload.title(),
                payload.description(),
                payload.style(),
                payload.durationMinutes(),
                payload.passingPercent(),
                payload.rules(),
                safeSections
        );
    }

    private SafeItem sanitizeItem(ExamPayload.Item it) {
        // Drop correctIndex, acceptableAnswers, correctMatches, rubric.
        return new SafeItem(
                it.id(),
                it.kind(),
                it.context(),
                it.sharedContextId(),
                it.audioText(),
                it.maxPlays(),
                it.prompt(),
                it.instruction(),
                it.options(),
                it.matchSources(),
                it.matchTargets(),
                it.minWords(),
                it.maxWords(),
                it.speakingSeconds(),
                it.points() == null ? 1 : it.points()
        );
    }

    /* ============================================================== */
    /*  Grade                                                         */
    /* ============================================================== */

    public AttemptResult grade(Exam exam, ExamPayload payload, Submission submission) {
        Map<String, Object> answers = submission.answers() == null
                ? Collections.emptyMap()
                : submission.answers();

        int totalScore = 0;
        int totalMax = 0;
        List<SectionResult> sectionResults = new ArrayList<>();

        for (ExamPayload.Section section : payload.sections()) {
            int sScore = 0;
            int sMax = 0;
            List<ItemResult> itemResults = new ArrayList<>();

            if (section.items() != null) {
                for (ExamPayload.Item item : section.items()) {
                    int max = item.points() == null ? 1 : item.points();
                    Object userAnswer = answers.get(item.id());
                    ItemResult ir = gradeItem(item, userAnswer, max);
                    itemResults.add(ir);
                    sScore += ir.points();
                    sMax += ir.maxPoints();
                }
            }

            int sPercent = sMax == 0 ? 0 : (int) Math.round(100.0 * sScore / sMax);
            boolean sectionPassed = section.minScore() == null || sScore >= section.minScore();

            sectionResults.add(new SectionResult(
                    section.id(),
                    section.name(),
                    sScore,
                    sMax,
                    sPercent,
                    sectionPassed,
                    itemResults
            ));

            totalScore += sScore;
            totalMax += sMax;
        }

        int totalPercent = totalMax == 0 ? 0 : (int) Math.round(100.0 * totalScore / totalMax);
        boolean passed = totalPercent >= payload.passingPercent();

        String overall = buildOverallFeedback(payload, sectionResults, totalPercent, passed);

        return new AttemptResult(
                /* id = */ null,            // controller fills this in after persist
                exam.getId().toString(),
                payload.title(),
                exam.getLevel(),
                totalScore,
                totalMax,
                totalPercent,
                payload.passingPercent(),
                passed,
                submission.durationSec(),
                sectionResults,
                overall
        );
    }

    /* ============================================================== */
    /*  Per-item grading                                              */
    /* ============================================================== */

    private ItemResult gradeItem(ExamPayload.Item item, Object userAnswer, int maxPoints) {
        switch (item.kind()) {
            case "MCQ":          return gradeMcq(item, userAnswer, maxPoints);
            case "TRUE_FALSE":   return gradeMcq(item, userAnswer, maxPoints); // same shape
            case "CLOZE":        return gradeCloze(item, userAnswer, maxPoints);
            case "MATCH":        return gradeMatch(item, userAnswer, maxPoints);
            case "SHORT_ANSWER": return gradeShortAnswer(item, userAnswer, maxPoints);
            case "WRITING":      return gradeOpenEnded(item, userAnswer, maxPoints, "writing");
            case "SPEAKING":     return gradeOpenEnded(item, userAnswer, maxPoints, "speaking");
            default:
                log.warn("Unknown item kind: {}", item.kind());
                return new ItemResult(item.id(), item.kind(), 0, maxPoints, false,
                        String.valueOf(userAnswer), null,
                        "Неизвестный тип задания.");
        }
    }

    private ItemResult gradeMcq(ExamPayload.Item item, Object userAnswer, int maxPoints) {
        Integer picked = asInt(userAnswer);
        Integer correct = item.correctIndex();
        boolean ok = picked != null && correct != null && picked.equals(correct);
        String userStr = picked != null && item.options() != null
                && picked >= 0 && picked < item.options().size()
                ? item.options().get(picked) : "—";
        String correctStr = correct != null && item.options() != null
                && correct >= 0 && correct < item.options().size()
                ? item.options().get(correct) : null;
        return new ItemResult(item.id(), item.kind(),
                ok ? maxPoints : 0, maxPoints, ok,
                userStr, correctStr, null);
    }

    private ItemResult gradeCloze(ExamPayload.Item item, Object userAnswer, int maxPoints) {
        String typed = userAnswer instanceof String s ? s : "";
        List<String> accept = item.acceptableAnswers() == null
                ? List.of() : item.acceptableAnswers();
        String norm = normalize(typed);
        boolean ok = accept.stream().anyMatch(a -> normalize(a).equals(norm));
        return new ItemResult(item.id(), item.kind(),
                ok ? maxPoints : 0, maxPoints, ok,
                typed.isBlank() ? "—" : typed,
                accept.isEmpty() ? null : accept.get(0),
                null);
    }

    private ItemResult gradeMatch(ExamPayload.Item item, Object userAnswer, int maxPoints) {
        // User answer: List<Integer> — picked target index for each source position.
        List<Integer> picks = asIntList(userAnswer);
        List<Integer> correct = item.correctMatches() == null
                ? List.of() : item.correctMatches();

        if (correct.isEmpty()) {
            return new ItemResult(item.id(), item.kind(), 0, maxPoints, false,
                    "—", null, "Нет эталона для сопоставления.");
        }

        // Award proportional credit per correctly matched pair.
        int matched = 0;
        for (int i = 0; i < correct.size(); i++) {
            if (i < picks.size() && picks.get(i) != null
                    && picks.get(i).equals(correct.get(i))) {
                matched++;
            }
        }
        int earned = (int) Math.round((double) matched / correct.size() * maxPoints);
        boolean perfect = matched == correct.size();

        // Build a readable summary.
        String userStr = picks.isEmpty() ? "—" : describeMatch(item, picks);
        String correctStr = describeMatch(item, correct);

        return new ItemResult(item.id(), item.kind(),
                earned, maxPoints, perfect,
                userStr, correctStr,
                perfect ? null : "Совпало: " + matched + " из " + correct.size());
    }

    private String describeMatch(ExamPayload.Item item, List<Integer> picks) {
        if (item.matchSources() == null || item.matchTargets() == null) return "—";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < picks.size() && i < item.matchSources().size(); i++) {
            Integer t = picks.get(i);
            String tgt = (t != null && t >= 0 && t < item.matchTargets().size())
                    ? item.matchTargets().get(t) : "—";
            if (i > 0) sb.append(" · ");
            sb.append(item.matchSources().get(i)).append(" → ").append(tgt);
        }
        return sb.toString();
    }

    private ItemResult gradeShortAnswer(ExamPayload.Item item, Object userAnswer, int maxPoints) {
        String typed = userAnswer instanceof String s ? s : "";
        if (typed.isBlank()) {
            return new ItemResult(item.id(), item.kind(), 0, maxPoints, false,
                    "—", firstAcceptable(item),
                    "Ответ не дан.");
        }
        // First try the deterministic acceptable list — saves an LLM call.
        if (item.acceptableAnswers() != null) {
            String norm = normalize(typed);
            boolean ok = item.acceptableAnswers().stream()
                    .anyMatch(a -> normalize(a).equals(norm));
            if (ok) {
                return new ItemResult(item.id(), item.kind(),
                        maxPoints, maxPoints, true, typed,
                        firstAcceptable(item), null);
            }
        }
        // Fall back to AI judgement against the reference.
        Rubric r = aiGrade(item, typed, "short");
        return new ItemResult(item.id(), item.kind(),
                Math.min(maxPoints, Math.max(0, r.score)), maxPoints,
                r.score >= maxPoints, typed,
                firstAcceptable(item), r.feedback);
    }

    private ItemResult gradeOpenEnded(ExamPayload.Item item, Object userAnswer,
                                      int maxPoints, String mode) {
        String typed = userAnswer instanceof String s ? s : "";
        if (typed.isBlank()) {
            return new ItemResult(item.id(), item.kind(), 0, maxPoints, false,
                    "—", null, "Ответ не предоставлен.");
        }
        Rubric r = aiGrade(item, typed, mode);
        // Scale the AI's 0–maxPoints output and clamp.
        int earned = Math.min(maxPoints, Math.max(0, r.score));
        return new ItemResult(item.id(), item.kind(),
                earned, maxPoints,
                earned >= Math.max(1, (int) Math.round(maxPoints * 0.6)),
                typed, null, r.feedback);
    }

    private String firstAcceptable(ExamPayload.Item item) {
        return item.acceptableAnswers() == null || item.acceptableAnswers().isEmpty()
                ? null : item.acceptableAnswers().get(0);
    }

    /* ============================================================== */
    /*  AI grading                                                    */
    /* ============================================================== */

    private record Rubric(int score, String feedback) {}

    private Rubric aiGrade(ExamPayload.Item item, String userText, String mode) {
        if (apiKey == null || apiKey.isBlank()) {
            return mockGrade(item, userText, mode);
        }
        try {
            return callOpenAi(item, userText, mode);
        } catch (Exception e) {
            log.warn("AI grading failed, using mock: {}", e.getMessage());
            return mockGrade(item, userText, mode);
        }
    }

    private Rubric callOpenAi(ExamPayload.Item item, String userText, String mode)
            throws Exception {

        int maxPoints = item.points() == null ? 1 : item.points();
        String rubricLines = item.rubric() == null || item.rubric().isEmpty()
                ? "- Соответствие заданию\n- Грамматика\n- Лексика\n- Связность"
                : "- " + String.join("\n- ", item.rubric());

        String wordHint = item.minWords() != null
                ? " Минимум %d слов.".formatted(item.minWords())
                : "";

        String system = """
                You are a strict but fair German language exam grader (telc/DTZ style).
                Grade the candidate's %s response against this rubric:
                %s
                Maximum score: %d points.%s

                Reply in this strict JSON only:
                {"score": <integer 0..%d>, "feedback": "<2-3 sentences in Russian explaining the grade and what to improve>"}
                Do not add markdown or commentary outside the JSON.
                """.formatted(mode, rubricLines, maxPoints, wordHint, maxPoints);

        String user = """
                Task prompt (German):
                %s

                Candidate's response (German):
                %s
                """.formatted(item.prompt() == null ? "" : item.prompt(), userText);

        Map<String, Object> body = Map.of(
                "model", model,
                "response_format", Map.of("type", "json_object"),
                "temperature", 0.2,
                "messages", List.of(
                        Map.of("role", "system", "content", system),
                        Map.of("role", "user",   "content", user)
                )
        );

        String json = client.post()
                .uri("/chat/completions")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .header(HttpHeaders.CONTENT_TYPE, "application/json")
                .body(body)
                .retrieve()
                .body(String.class);

        JsonNode root = mapper.readTree(json);
        String raw = root.path("choices").get(0).path("message").path("content").asText("{}");
        JsonNode result = mapper.readTree(raw);

        int score = result.path("score").asInt(0);
        String fb = result.path("feedback").asText("").trim();
        if (fb.isEmpty()) fb = "AI не смог дать развёрнутый комментарий.";
        return new Rubric(score, fb);
    }

    /**
     * Local heuristic fallback so the demo grades open-ended items without
     * an OpenAI key. Scores by length & structural sanity, never above 80%.
     */
    private Rubric mockGrade(ExamPayload.Item item, String userText, String mode) {
        int maxPoints = item.points() == null ? 1 : item.points();
        int wordCount = userText.trim().isEmpty() ? 0
                : userText.trim().split("\\s+").length;

        int min = item.minWords() != null ? item.minWords() : 30;
        int max = item.maxWords() != null ? item.maxWords() : Math.max(120, min * 3);

        // Score curve: 0 if empty, ramp up to 0.8 around the target window.
        double frac;
        if (wordCount == 0) frac = 0;
        else if (wordCount < min / 2) frac = 0.25;
        else if (wordCount < min) frac = 0.45;
        else if (wordCount <= max) frac = 0.75;
        else frac = 0.65; // over-long is mildly penalized

        // Tiny structural bonus for sentence-ending punctuation.
        long sentences = userText.chars().filter(c -> c == '.' || c == '!' || c == '?').count();
        if (sentences >= 3) frac = Math.min(0.85, frac + 0.05);

        int score = (int) Math.round(maxPoints * frac);

        String fb;
        if (wordCount == 0) {
            fb = "Ответ пуст. Напишите хотя бы " + min + " слов.";
        } else if (wordCount < min) {
            fb = "Слов мало (" + wordCount + " из " + min + "+). "
               + "Раскройте мысль шире, добавьте примеры. "
               + "Демо-режим: для подробной обратной связи нужен OpenAI ключ.";
        } else if (wordCount > max) {
            fb = "Текст длинноват (" + wordCount + " слов, рекомендуется до " + max + "). "
               + "Структурируйте чётче. Демо-режим без AI-оценки.";
        } else {
            fb = "Объём в норме (" + wordCount + " слов). "
               + "Включите OpenAI ключ для разбора грамматики, лексики и связности.";
        }
        return new Rubric(score, fb);
    }

    /* ============================================================== */
    /*  Overall feedback                                              */
    /* ============================================================== */

    private String buildOverallFeedback(ExamPayload payload,
                                        List<SectionResult> sections,
                                        int totalPercent,
                                        boolean passed) {
        StringBuilder sb = new StringBuilder();
        if (passed) {
            sb.append("Поздравляем — экзамен сдан! ");
            sb.append("Итог: ").append(totalPercent).append("% ");
            sb.append("(проходной балл — ").append(payload.passingPercent()).append("%). ");
        } else {
            sb.append("Экзамен не сдан. ");
            sb.append("Набрано ").append(totalPercent).append("% ");
            sb.append("из необходимых ").append(payload.passingPercent()).append("%. ");
        }
        // Identify weakest section.
        SectionResult weakest = sections.stream()
                .filter(s -> s.maxScore() > 0)
                .min(Comparator.comparingInt(SectionResult::percent))
                .orElse(null);
        SectionResult strongest = sections.stream()
                .filter(s -> s.maxScore() > 0)
                .max(Comparator.comparingInt(SectionResult::percent))
                .orElse(null);
        if (strongest != null && strongest.maxScore() > 0) {
            sb.append("Сильнее всего — ").append(strongest.name())
              .append(" (").append(strongest.percent()).append("%). ");
        }
        if (weakest != null && weakest != strongest && weakest.percent() < 70) {
            sb.append("Слабее всего — ").append(weakest.name())
              .append(" (").append(weakest.percent()).append("%). Сосредоточьтесь на нём при подготовке.");
        }
        return sb.toString().trim();
    }

    /* ============================================================== */
    /*  Helpers                                                       */
    /* ============================================================== */

    private static final Pattern NON_ALPHANUM = Pattern.compile("[^\\p{L}\\p{N}]+");

    /** Lowercase, strip diacritics, collapse non-alphanumeric. */
    private static String normalize(String s) {
        if (s == null) return "";
        String n = Normalizer.normalize(s.toLowerCase(Locale.ROOT), Normalizer.Form.NFD);
        n = n.replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        // Preserve umlauts that we already mapped above; this also normalizes ß → ss
        n = n.replace("ß", "ss");
        return NON_ALPHANUM.matcher(n).replaceAll(" ").trim();
    }

    private static Integer asInt(Object o) {
        if (o instanceof Integer i) return i;
        if (o instanceof Number n) return n.intValue();
        if (o instanceof String s) {
            try { return Integer.parseInt(s.trim()); } catch (Exception ignored) {}
        }
        return null;
    }

    @SuppressWarnings("unchecked")
    private static List<Integer> asIntList(Object o) {
        if (o instanceof List<?> list) {
            List<Integer> out = new ArrayList<>(list.size());
            for (Object x : list) out.add(asInt(x));
            return out;
        }
        return List.of();
    }
}
