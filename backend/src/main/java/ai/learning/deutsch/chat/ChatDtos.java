package ai.learning.deutsch.chat;

import jakarta.validation.constraints.NotBlank;

public class ChatDtos {

    public record ChatRequest(
            @NotBlank String message,
            String scenario,
            String level
    ) {}

    public record ChatResponse(
            String id,
            String role,
            String content,
            String correction,
            String explanation,
            String createdAt
    ) {}
}
