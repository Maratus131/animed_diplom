package com.example.animed.dto.bot;

import jakarta.validation.constraints.NotBlank;

public record FeatureUpsertRequest(
        @NotBlank String code,
        @NotBlank String name
) {
}

