package ai.learning.deutsch.lessons;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lessons")
public class LessonController {

    private static final List<Map<String, Object>> LESSONS = List.of(
            Map.of("id", "a1-1", "level", "A1", "title", "Begrüßung & Vorstellung",
                   "description", "Hallo, ich heiße…", "duration", 8, "category", "speaking", "xp", 20),
            Map.of("id", "a1-2", "level", "A1", "title", "Verben konjugieren: sein, haben",
                   "description", "ich bin, du hast…", "duration", 12, "category", "grammar", "xp", 25),
            Map.of("id", "a1-3", "level", "A1", "title", "Zahlen 1–100",
                   "description", "eins, zwei, drei…", "duration", 10, "category", "vocabulary", "xp", 20),
            Map.of("id", "a2-1", "level", "A2", "title", "Perfekt mit haben/sein",
                   "description", "Ich habe gegessen…", "duration", 14, "category", "grammar", "xp", 30),
            Map.of("id", "b1-1", "level", "B1", "title", "Konjunktiv II",
                   "description", "Ich würde gerne…", "duration", 18, "category", "grammar", "xp", 40),
            Map.of("id", "b2-1", "level", "B2", "title", "Passiv",
                   "description", "Es wird gemacht.", "duration", 20, "category", "grammar", "xp", 45),
            Map.of("id", "c1-1", "level", "C1", "title", "Nominalstil & Verbalstil",
                   "description", "Academic register", "duration", 22, "category", "grammar", "xp", 60)
    );

    @GetMapping
    public List<Map<String, Object>> list(@RequestParam(required = false) String level) {
        if (level == null || level.isBlank()) return LESSONS;
        return LESSONS.stream().filter(l -> level.equalsIgnoreCase((String) l.get("level"))).toList();
    }
}
