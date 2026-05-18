package ai.learning.deutsch.chat;

import ai.learning.deutsch.chat.ChatDtos.ChatRequest;
import ai.learning.deutsch.chat.ChatDtos.ChatResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Talks to OpenAI Chat Completions if OPENAI_API_KEY is set,
 * otherwise returns a smart mocked reply so the UI is always functional.
 */
@Service
public class AiChatService {

    private static final Logger log = LoggerFactory.getLogger(AiChatService.class);

    @Value("${app.openai.api-key:}")
    private String apiKey;

    @Value("${app.openai.model:gpt-4o-mini}")
    private String model;

    private final ObjectMapper mapper = new ObjectMapper();
    private final RestClient client = RestClient.builder()
            .baseUrl("https://api.openai.com/v1")
            .build();

    public ChatResponse chat(ChatRequest req) {
        if (apiKey == null || apiKey.isBlank()) {
            return mock(req);
        }
        try {
            return callOpenAi(req);
        } catch (Exception e) {
            log.warn("OpenAI call failed, falling back to mock: {}", e.getMessage());
            return mock(req);
        }
    }

    private ChatResponse callOpenAi(ChatRequest req) throws Exception {
        String level = req.level() == null ? "A1" : req.level();
        String scenario = req.scenario() == null ? "free" : req.scenario();
        String system = """
                You are a friendly German tutor for CEFR level %s.
                The student is roleplaying scenario: %s.
                Always reply in this strict JSON shape:
                {
                  "content": "<your German reply, adapted to %s>",
                  "correction": "<corrected German version of the student's last sentence, or empty>",
                  "explanation": "<short Russian explanation of the grammar/vocab fix, or empty>"
                }
                Keep replies short and natural. Never break character.
                """.formatted(level, scenario, level);

        Map<String, Object> body = Map.of(
                "model", model,
                "response_format", Map.of("type", "json_object"),
                "messages", List.of(
                        Map.of("role", "system", "content", system),
                        Map.of("role", "user", "content", req.message())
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
        JsonNode reply = mapper.readTree(raw);

        return new ChatResponse(
                "m_" + UUID.randomUUID(),
                "ai",
                reply.path("content").asText(""),
                emptyToNull(reply.path("correction").asText("")),
                emptyToNull(reply.path("explanation").asText("")),
                Instant.now().toString()
        );
    }

    private ChatResponse mock(ChatRequest req) {
        String msg = req.message().toLowerCase();
        String content = "Sehr gut! Erzähl mir mehr auf Deutsch. (Niveau: " + safe(req.level()) + ")";
        String correction = null;
        String explanation = null;

        if (msg.contains("ich gehen")) {
            correction = "Ich gehe heute in die Schule.";
            explanation = "Глагол *gehen* нужно спрягать: ich gehe, du gehst, er geht. После *in* при движении — Akkusativ: in die Schule.";
            content = "Verstanden! Wohin gehst du am Wochenende?";
        } else if (msg.contains("hallo") || msg.contains("hi")) {
            content = "Hallo! Schön, dich kennenzulernen. Wie heißt du und woher kommst du?";
        }

        return new ChatResponse(
                "m_" + UUID.randomUUID(),
                "ai",
                content,
                correction,
                explanation,
                Instant.now().toString()
        );
    }

    private String safe(String s) { return s == null ? "A1" : s; }
    private String emptyToNull(String s) { return s == null || s.isBlank() ? null : s; }
}
