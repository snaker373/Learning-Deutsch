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
 * An immutable exam template — the test definition.
 *
 * Stores the full exam structure (sections, items, scoring rules) as JSON in
 * a TEXT column so we don't have to model every question type as a separate
 * relation. Use {@link ExamPayload} for typed access.
 *
 * The seed loader hydrates this table from /data/exams/*.json on startup if
 * the table is empty, mirroring the dictionary pattern.
 */
@Entity
@Table(name = "exams", indexes = {
    @Index(name = "idx_exams_level", columnList = "level"),
    @Index(name = "idx_exams_code",  columnList = "code", unique = true)
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Exam {

    @Id
    @GeneratedValue
    private UUID id;

    /** Stable, user-facing slug, e.g. "telc-style-b1-1". Used in URLs. */
    @Column(nullable = false, length = 64, unique = true)
    private String code;

    /** A1 / A2 / B1 / B2 / C1 / C2 */
    @Column(nullable = false, length = 4)
    private String level;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 600)
    private String description;

    /** "telc-style", "dtz-style" — branding-free internal taxonomy. */
    @Column(nullable = false, length = 32)
    private String style;

    /** Total duration in minutes (sum of section durations). */
    @Column(nullable = false)
    private int durationMinutes;

    /** Passing score in percent (0–100). telc default ≈ 60. */
    @Column(nullable = false)
    private int passingPercent;

    /**
     * Full exam payload as JSON: sections, items, correct answers,
     * rubric prompts. Stored as TEXT so it works on both H2 and Postgres.
     */
    @Column(name = "payload_json", nullable = false, columnDefinition = "TEXT")
    @JsonIgnore // serialized via /api/exams endpoint that hydrates ExamPayload
    private String payloadJson;

    @Column(nullable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }
}
