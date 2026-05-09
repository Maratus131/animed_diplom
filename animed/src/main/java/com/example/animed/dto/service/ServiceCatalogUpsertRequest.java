package com.example.animed.dto.service;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record ServiceCatalogUpsertRequest(
        @NotBlank String name,
        String description,
        @NotNull @DecimalMin(value = "0.0") BigDecimal price,
        @NotNull @Min(5) Integer durationMinutes,
        @NotEmpty List<UUID> doctorIds
) {
}
