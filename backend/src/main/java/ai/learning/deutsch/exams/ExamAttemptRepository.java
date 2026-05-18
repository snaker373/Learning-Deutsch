package ai.learning.deutsch.exams;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, UUID> {
    List<ExamAttempt> findTop20ByUserIdOrderByCreatedAtDesc(UUID userId);
    List<ExamAttempt> findTop20ByExamIdOrderByCreatedAtDesc(UUID examId);
}
