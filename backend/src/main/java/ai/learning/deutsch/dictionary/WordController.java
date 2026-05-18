package ai.learning.deutsch.dictionary;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@RestController
@RequestMapping("/api/dictionary")
public class WordController {

    private final WordRepository repo;

    public WordController(WordRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public Page<Word> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String pos,
            @RequestParam(required = false) String topic,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size
    ) {
        size = Math.min(Math.max(size, 1), 100);
        Sort sort = Sort.by(Sort.Direction.ASC, "frequency").and(Sort.by("lemma"));
        return repo.search(blank(q), blank(level), blank(pos), blank(topic),
                PageRequest.of(Math.max(page, 0), size, sort));
    }

    @GetMapping("/random")
    public List<Word> random(
            @RequestParam(required = false) String level,
            @RequestParam(defaultValue = "10") int limit
    ) {
        limit = Math.min(Math.max(limit, 1), 100);
        return repo.randomByLevel(blank(level), limit);
    }

    @GetMapping("/{id}")
    public Word get(@PathVariable UUID id) {
        return repo.findById(id).orElseThrow(() ->
                new ResponseStatusException(NOT_FOUND, "Word not found"));
    }

    @GetMapping("/stats")
    public Map<String, Long> stats() {
        return Map.of(
                "total", repo.count(),
                "A1", repo.countByLevel("A1"),
                "A2", repo.countByLevel("A2"),
                "B1", repo.countByLevel("B1"),
                "B2", repo.countByLevel("B2"),
                "C1", repo.countByLevel("C1"),
                "C2", repo.countByLevel("C2")
        );
    }

    private static String blank(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }
}
