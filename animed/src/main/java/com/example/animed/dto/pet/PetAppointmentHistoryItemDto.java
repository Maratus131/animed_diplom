package com.example.animed.dto.pet;

import java.time.LocalDateTime;
import java.util.UUID;

public record PetAppointmentHistoryItemDto(
        UUID appointmentId,
        LocalDateTime datetime,
        String doctorName,
        String status,
        String serviceName
) {
}

