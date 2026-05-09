package com.example.animed.dto.appointment;

import com.example.animed.entity.Gender;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class AppointmentCardDtoResponse {
    private UUID cardId;
    private UUID appointmentId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private UUID doctorId;
    private String doctorFirstName;
    private String doctorLastName;
    private String specialization;

    private UUID clientId;
    private String clientFirstName;
    private String clientLastName;
    private String clientPhoneNumber;

    private UUID petId;
    private String petName;
    private Gender petGender;
    private Double petWeight;
    private Boolean sterilized;
    private Long breedId;
    private String breedName;
    private Long speciesId;

    private LocalDateTime appointmentDatetime;
    private String appointmentStatus;
    private String appointmentVisitReason;

    private String botSummary;
    private String complaints;
    private String inspectionResult;
    private String diagnosis;
    private String recommendations;
    private String treatment;
    private String doctorNotes;
}
