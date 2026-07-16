package com.example.animed.dto.appointment;

import com.example.animed.entity.Gender;

import java.time.LocalDateTime;
import java.util.UUID;

public record AppointmentCardDtoResponse(
        UUID cardId,
        UUID appointmentId,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        UUID doctorId,
        String doctorFirstName,
        String doctorLastName,
        String specialization,
        UUID clientId,
        String clientFirstName,
        String clientLastName,
        String clientPhoneNumber,
        UUID petId,
        String petName,
        Gender petGender,
        Double petWeight,
        Boolean sterilized,
        Long breedId,
        String breedName,
        Long speciesId,
        LocalDateTime appointmentDatetime,
        String appointmentStatus,
        String appointmentVisitReason,
        String serviceName,
        String botSummary,
        String complaints,
        String inspectionResult,
        String diagnosis,
        String recommendations,
        String treatment,
        String doctorNotes,
        String vaccineName
) {
}
