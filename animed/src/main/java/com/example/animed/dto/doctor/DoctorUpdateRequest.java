package com.example.animed.dto.doctor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record DoctorUpdateRequest(
        @NotBlank String firstName,
        @NotBlank String lastName,
        @NotNull Integer specializationId,
        UUID userId
) {
}
