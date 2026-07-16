package com.example.animed.dto.appointment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.UUID;

public record CreateAppointmentDtoRequest(
        UUID doctorId,
        @NotNull UUID clientId,
        @NotNull UUID petId,
        @NotNull Long serviceId,
        LocalDateTime datetime,
        UUID slotId,
        @NotBlank String visitReason,
        String botSummary
) {
}
