package com.example.animed.dto.ai;

import jakarta.validation.constraints.NotBlank;

public record GigaChatMessageRequest(
        @NotBlank String message,
        String model
) {
}

