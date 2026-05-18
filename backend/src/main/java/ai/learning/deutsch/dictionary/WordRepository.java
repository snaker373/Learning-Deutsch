package ai.learning.deutsch.dictionary;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface WordRepository extends JpaRepository<Word, UUID> {

    @Query("""
            SELECT w FROM Word w
            WHERE (:level IS NULL OR w.level = :level)
              AND (:pos   IS NULL OR w.pos   = :pos)
              AND (:topic IS NULL OR w.topic = :topic)
              AND (:q     IS NULL
                   OR LOWER(w.lemma)       LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(w.translation) LIKE LOWER(CONCAT('%', :q, '%')))
            """)
    Page<Word> search(@Param("q") String q,
                      @Param("level") String level,
                      @Param("pos") String pos,
                      @Param("topic") String topic,
                      Pageable pageable);

    @Query(value = "SELECT * FROM words WHERE (?1 IS NULL OR level = ?1) ORDER BY RANDOM() LIMIT ?2",
           nativeQuery = true)
    List<Word> randomByLevel(String level, int limit);

    long countByLevel(String level);
}
