package com.example.animed.dto.appointment;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record AppointmentDtoResponse(
        UUID id,
        UUID doctorId,
        String doctorFirstName,
        String doctorLastName,
        UUID clientId,
        UUID petId,
        String petName,
        Long serviceId,
        String serviceName,
        BigDecimal servicePrice,
        LocalDateTime datetime,
        String visitReason,
        String status,
        LocalDateTime createdAt,
        int durationMinutes,
        boolean walkIn
) {
}
