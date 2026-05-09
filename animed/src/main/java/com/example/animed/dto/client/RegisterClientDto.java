package com.example.animed.dto.client;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterClientDto(
        @NotBlank String login,
        @NotBlank @Size(min = 8, max = 72) String password,
        @NotBlank @Email String email,
        @NotBlank String firstName,
        @NotBlank String lastName,
        @NotBlank String phoneNumber
) {
}
