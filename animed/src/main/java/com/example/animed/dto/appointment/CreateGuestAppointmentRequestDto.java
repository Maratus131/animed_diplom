package com.example.animed.dto.appointment;

import jakarta.validation.constraints.NotBlank;
public record CreateGuestAppointmentRequestDto(
        @NotBlank String fullName,
        @NotBlank String phoneNumber,
        String chatSummary
) {
}
