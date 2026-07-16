package com.example.animed.controller.ai;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.chat.ChatMessageRequest;
import com.example.animed.dto.chat.ChatMessageResponse;
import com.example.animed.service.ai.ChatBotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatBotService chatBotService;

    @PostMapping("/message")
    @ApiAccess(type = ApiAccessType.PUBLIC, note = "Если передан JWT, бот может использовать контекст пользователя.")
    public ResponseEntity<ChatMessageResponse> message(
            @Valid @RequestBody ChatMessageRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(chatBotService.handle(request.sessionId(), request.message(), authentication));
    }
}
