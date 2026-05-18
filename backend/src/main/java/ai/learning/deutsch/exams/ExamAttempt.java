package ai.learning.deutsch.exams;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/**
 * One graded attempt at an exam. Anonymous attempts are allowed
 * (userId may be null) so users can try the exam without registering.
 */
@Entity
@Table(name = "exam_attempts", indexes = {
    @Index(name = "idx_attempts_exam", columnList = "exam_id"),
    @Index(name = "idx_attempts_user", columnList = "user_id"),
    @Index(name = "idx_attempts_created", columnList = "created_at")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExamAttempt {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "exam_id", nullable = false)
    private UUID examId;

    /** Null for anonymous (not signed in). */
    @Column(name = "user_id")
    private UUID userId;

    /** Total achieved score (sum across all sections). */
    @Column(nullable = false)
    private int score;

    /** Maximum possible score for this exam. */
    @Column(name = "max_score", nullable = false)
    private int maxScore;

    /** Convenience: 0–100. */
    @Column(nullable = false)
    private int percent;

    @Column(nullable = false)
    private boolean passed;

    /** Total time spent, in seconds. */
    @Column(name = "duration_sec", nullable = false)
    private int durationSec;

    /**
     * Full graded payload as JSON: per-section scores, per-item correctness,
     * AI feedback for open-ended sections.
     */
    @Column(name = "result_json", nullable = false, columnDefinition = "TEXT")
    @JsonIgnore
    private String resultJson;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }
}
