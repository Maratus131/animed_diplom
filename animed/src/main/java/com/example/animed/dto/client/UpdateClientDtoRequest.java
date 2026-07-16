package com.example.animed.dto.client;

import jakarta.validation.constraints.NotBlank;

public record UpdateClientDtoRequest(
        @NotBlank String firstName,
        @NotBlank String lastName,
        @NotBlank String phoneNumber,
        @NotBlank String email
) {
}
