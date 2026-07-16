package com.example.animed.dto.appointment;

import jakarta.validation.constraints.Size;

public record ProcessGuestAppointmentRequestDto(
        @Size(max = 1000) String adminComment
) {
}
