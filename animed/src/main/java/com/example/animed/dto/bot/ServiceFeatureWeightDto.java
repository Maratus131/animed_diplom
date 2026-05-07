package com.example.animed.dto.bot;

public record ServiceFeatureWeightDto(
        Integer featureId,
        String code,
        String name,
        Integer weight
) {
}

