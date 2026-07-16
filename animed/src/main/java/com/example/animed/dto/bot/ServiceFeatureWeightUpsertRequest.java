package com.example.animed.dto.bot;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ServiceFeatureWeightUpsertRequest(
        @NotNull Integer featureId,
        @NotNull @Min(1) Integer weight
) {
}

