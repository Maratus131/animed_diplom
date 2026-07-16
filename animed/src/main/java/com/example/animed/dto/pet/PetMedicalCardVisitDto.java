package com.example.animed.dto.pet;

import java.time.LocalDateTime;
import java.util.UUID;

public record PetMedicalCardVisitDto(
        UUID appointmentId,
        UUID cardId,
        LocalDateTime datetime,
        String doctorName,
        String serviceName,
        String specialization,
        String visitReason,
        String complaints,
        String inspectionResult,
        String diagnosis,
        String recommendations,
        String treatment,
        String doctorNotes
) {
}

