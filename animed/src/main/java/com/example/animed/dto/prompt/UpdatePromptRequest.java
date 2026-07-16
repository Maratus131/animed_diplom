package com.example.animed.dto.prompt;

import jakarta.validation.constraints.NotNull;

public record UpdatePromptRequest(
        @NotNull String content
) {
}

