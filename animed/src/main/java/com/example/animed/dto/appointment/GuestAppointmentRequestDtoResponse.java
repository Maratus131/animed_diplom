package com.example.animed.dto.appointment;

import java.time.LocalDateTime;
import java.util.UUID;

public record GuestAppointmentRequestDtoResponse(
        UUID id,
        String fullName,
        String phoneNumber,
        String chatSummary,
        String adminComment,
        String status,
        LocalDateTime createdAt
) {
}
