package com.example.animed.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Data
public class ServiceCatalogDtoResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private List<UUID> doctorIds;
}
