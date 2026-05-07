package com.example.animed.dto.chat;

import jakarta.validation.constraints.NotBlank;

public record ChatMessageRequest(
        String sessionId,
        @NotBlank String message
) {
}

