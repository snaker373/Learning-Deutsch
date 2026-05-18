package ai.learning.deutsch.chat;

import ai.learning.deutsch.chat.ChatDtos.ChatRequest;
import ai.learning.deutsch.chat.ChatDtos.ChatResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final AiChatService aiChatService;

    public ChatController(AiChatService aiChatService) {
        this.aiChatService = aiChatService;
    }

    @PostMapping("/message")
    public ChatResponse send(@Valid @RequestBody ChatRequest req) {
        return aiChatService.chat(req);
    }
}
