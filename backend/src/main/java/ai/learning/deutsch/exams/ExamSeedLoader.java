package ai.learning.deutsch.exams;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Seeds exam templates from /data/exams/*.json on startup.
 *
 * Strategy:
 *   - For each JSON file we read the `code` slug.
 *   - If an exam with that code already exists, we skip — exams are immutable
 *     once seeded (to keep stored attempts comparable). Edits require a new
 *     code.
 *   - If it does not exist, we extract metadata (level, title, …) and store
 *     the rest of the JSON as the payload column.
 *
 * This means re-running the app picks up new exams without disturbing
 * existing ones, and clearing the table triggers a full reseed.
 */
@Component
public class ExamSeedLoader implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(ExamSeedLoader.class);

    private final ExamRepository repo;
    private final ObjectMapper mapper;

    public ExamSeedLoader(ExamRepository repo, ObjectMapper mapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        try {
            Resource[] files = new PathMatchingResourcePatternResolver()
                    .getResources("classpath*:data/exams/*.json");

            int created = 0;
            int skipped = 0;
            List<String> bad = new ArrayList<>();

            for (Resource res : files) {
                try (InputStream in = res.getInputStream()) {
                    JsonNode root = mapper.readTree(in);
                    if (!root.isObject()) {
                        bad.add(res.getFilename() + " (not an object)");
                        continue;
                    }

                    String code = text(root, "code");
                    if (code == null || code.isBlank()) {
                        bad.add(res.getFilename() + " (missing code)");
                        continue;
                    }

                    Optional<Exam> existing = repo.findByCode(code);
                    if (existing.isPresent()) {
                        skipped++;
                        continue;
                    }

                    String level = text(root, "level");
                    String title = text(root, "title");
                    String desc  = text(root, "description");
                    String style = text(root, "style");
                    int duration = root.path("durationMinutes").asInt(60);
                    int passing  = root.path("passingPercent").asInt(60);

                    if (level == null || title == null || style == null) {
                        bad.add(res.getFilename() + " (missing required field)");
                        continue;
                    }

                    // Strip the metadata fields out of the payload so the
                    // payload column only stores what's exam-payload-specific.
                    // (Keeping them is also fine, but this keeps the round-trip
                    // smaller and less redundant.)
                    ObjectNode payloadNode = ((ObjectNode) root).deepCopy();
                    payloadNode.remove("code");
                    String payloadJson = mapper.writeValueAsString(payloadNode);

                    Exam exam = Exam.builder()
                            .code(code)
                            .level(level)
                            .title(title)
                            .description(desc)
                            .style(style)
                            .durationMinutes(duration)
                            .passingPercent(passing)
                            .payloadJson(payloadJson)
                            .build();
                    repo.save(exam);
                    created++;
                } catch (Exception e) {
                    bad.add(res.getFilename() + " (" + e.getMessage() + ")");
                }
            }

            log.info("Exam seed: created={}, skipped={}, total={}",
                    created, skipped, repo.count());
            if (!bad.isEmpty()) {
                log.warn("Exam seed problems: {}", bad);
            }
        } catch (Exception e) {
            log.error("Failed to enumerate exam seed resources: {}", e.getMessage(), e);
        }
    }

    private static String text(JsonNode node, String field) {
        JsonNode v = node.path(field);
        return v.isMissingNode() || v.isNull() ? null : v.asText();
    }
}
