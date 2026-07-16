package com.example.animed.dto.prompt;

public record PromptContentDto(
        String name,
        String content,
        boolean overridden
) {
}

