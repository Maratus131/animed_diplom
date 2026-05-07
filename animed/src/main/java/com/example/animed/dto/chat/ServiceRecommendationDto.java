package com.example.animed.dto.chat;

import java.math.BigDecimal;

public record ServiceRecommendationDto(
        Long id,
        String name,
        BigDecimal price,
        Integer durationMinutes,
        String description
) {
}

