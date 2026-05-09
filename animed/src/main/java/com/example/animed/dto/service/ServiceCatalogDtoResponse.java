package com.example.animed.dto.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record ServiceCatalogDtoResponse(
        Long id,
        String name,
        String description,
        BigDecimal price,
        Integer durationMinutes,
        List<UUID> doctorIds
) {
}
