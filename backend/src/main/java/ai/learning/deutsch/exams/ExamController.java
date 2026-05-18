package ai.learning.deutsch.exams;

import ai.learning.deutsch.exams.ExamDtos.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.springframework.http.HttpStatus.*;

/**
 * Public exam endpoints. None of them leak correct answers until the user
 * submits an attempt — the controller pipes the stored payload through
 * {@link ExamGradingService#sanitize(ExamPayload)} before sending to the client.
 */
@RestController
@RequestMapping("/api/exams")
public class ExamController {

    private static final Logger log = LoggerFactory.getLogger(ExamController.class);

    private final ExamRepository exams;
    private final ExamAttemptRepository attempts;
    private final ExamGradingService grader;
    private final ObjectMapper mapper;

    public ExamController(ExamRepository exams,
                          ExamAttemptRepository attempts,
                          ExamGradingService grader,
                          ObjectMapper mapper) {
        this.exams = exams;
        this.attempts = attempts;
        this.grader = grader;
        this.mapper = mapper;
    }

    /* -------------------------------------------------------------- */
    /*  GET /api/exams                                                */
    /* -------------------------------------------------------------- */
    @GetMapping
    public List<ExamSummary> list() {
        return exams.findAllByOrderByLevelAscTitleAsc().stream()
                .map(this::toSummary)
                .toList();
    }

    /* -------------------------------------------------------------- */
    /*  GET /api/exams/{idOrCode}                                     */
    /*  Returns the full exam structure WITHOUT correct answers,      */
    /*  ready for the take-page to render.                            */
    /* -------------------------------------------------------------- */
    @GetMapping("/{idOrCode}")
    public ExamForTaking forTaking(@PathVariable String idOrCode) {
        Exam exam = lookup(idOrCode);
        ExamPayload payload = parse(exam);
        return grader.sanitize(exam, payload);
    }

    /* -------------------------------------------------------------- */
    /*  POST /api/exams/{idOrCode}/grade                              */
    /*  Body: Submission { examId, answers, durationSec }             */
    /* -------------------------------------------------------------- */
    @PostMapping("/{idOrCode}/grade")
    public AttemptResult grade(@PathVariable String idOrCode,
                               @Valid @RequestBody Submission submission) {
        Exam exam = lookup(idOrCode);
        ExamPayload payload = parse(exam);

        AttemptResult result = grader.grade(exam, payload, submission);

        // Persist a record of the attempt so the result page can be linked & shared.
        try {
            ExamAttempt attempt = ExamAttempt.builder()
                    .examId(exam.getId())
                    // userId left null until we wire SecurityContext-based identity
                    .score(result.score())
                    .maxScore(result.maxScore())
                    .percent(result.percent())
                    .passed(result.passed())
                    .durationSec(submission.durationSec())
                    .resultJson(mapper.writeValueAsString(result))
                    .build();
            ExamAttempt saved = attempts.save(attempt);
            // Echo the persisted id back to the client so /exams/result/{id} works.
            return new AttemptResult(
                    saved.getId().toString(),
                    result.examId(),
                    result.examTitle(),
                    result.examLevel(),
                    result.score(),
                    result.maxScore(),
                    result.percent(),
                    result.passingPercent(),
                    result.passed(),
                    result.durationSec(),
                    result.sections(),
                    result.overallFeedback()
            );
        } catch (Exception e) {
            log.warn("Failed to persist attempt: {}", e.getMessage());
            return result;
        }
    }

    /* -------------------------------------------------------------- */
    /*  GET /api/exams/result/{attemptId}                             */
    /*  Loads a stored result. Used by the share-link flow.           */
    /* -------------------------------------------------------------- */
    @GetMapping("/result/{attemptId}")
    public AttemptResult result(@PathVariable UUID attemptId) {
        ExamAttempt a = attempts.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Attempt not found"));
        try {
            return mapper.readValue(a.getResultJson(), AttemptResult.class);
        } catch (Exception e) {
            throw new ResponseStatusException(INTERNAL_SERVER_ERROR,
                    "Failed to read attempt result", e);
        }
    }

    /* -------------------------------------------------------------- */
    /*  Helpers                                                       */
    /* -------------------------------------------------------------- */
    private Exam lookup(String idOrCode) {
        // Try UUID first, then fall back to code lookup so URLs can use either.
        try {
            UUID uuid = UUID.fromString(idOrCode);
            Optional<Exam> byId = exams.findById(uuid);
            if (byId.isPresent()) return byId.get();
        } catch (IllegalArgumentException ignored) {
            // not a uuid → treat as code
        }
        return exams.findByCode(idOrCode)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Exam not found"));
    }

    private ExamPayload parse(Exam exam) {
        try {
            return mapper.readValue(exam.getPayloadJson(), ExamPayload.class);
        } catch (Exception e) {
            log.error("Corrupt exam payload for {}: {}", exam.getCode(), e.getMessage());
            throw new ResponseStatusException(INTERNAL_SERVER_ERROR, "Exam data corrupted");
        }
    }

    private ExamSummary toSummary(Exam exam) {
        ExamPayload payload = parse(exam);
        List<SectionSummary> sections = payload.sections().stream()
                .map(s -> new SectionSummary(
                        s.id(),
                        s.name(),
                        s.description(),
                        s.durationMinutes(),
                        s.maxScore(),
                        s.items() == null ? 0 : s.items().size()
                ))
                .toList();
        return new ExamSummary(
                exam.getId().toString(),
                exam.getCode(),
                exam.getLevel(),
                exam.getTitle(),
                exam.getDescription(),
                exam.getStyle(),
                exam.getDurationMinutes(),
                exam.getPassingPercent(),
                sections
        );
    }

    /* Used by ExamGradingService when it needs to read raw answer maps. */
    static final TypeReference<java.util.Map<String, Object>> ANSWER_MAP_TYPE =
            new TypeReference<>() {};
}
