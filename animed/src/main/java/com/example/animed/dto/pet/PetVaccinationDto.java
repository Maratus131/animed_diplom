package com.example.animed.dto.pet;

import java.time.LocalDateTime;
import java.util.UUID;

public record PetVaccinationDto(
        UUID appointmentId,
        String vaccineName,
        LocalDateTime vaccinationDate,
        LocalDateTime validUntil,
        String status,
        String doctorName,
        String comment
) {
}

