package ai.learning.deutsch.dictionary;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.List;

/**
 * Seeds the words table from /data/words.json on startup, but only if the
 * table is empty. This makes Docker volumes safe — re-runs won't duplicate
 * data, and clearing the DB triggers a fresh seed.
 */
@Component
public class WordSeedLoader implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(WordSeedLoader.class);

    private final WordRepository repo;
    private final ObjectMapper mapper = new ObjectMapper();

    public WordSeedLoader(WordRepository repo) {
        this.repo = repo;
    }

    @Override
    public void run(ApplicationArguments args) {
        long existing = repo.count();
        if (existing > 0) {
            log.info("Dictionary already has {} words — skipping seed", existing);
            return;
        }

        try (InputStream in = new ClassPathResource("data/words.json").getInputStream()) {
            List<Word> words = mapper.readValue(in, new TypeReference<>() {});
            // Reset any incoming IDs so JPA generates fresh ones
            words.forEach(w -> w.setId(null));
            repo.saveAll(words);
            log.info("Seeded {} dictionary words", words.size());
        } catch (Exception e) {
            log.error("Failed to seed dictionary words: {}", e.getMessage(), e);
        }
    }
}
