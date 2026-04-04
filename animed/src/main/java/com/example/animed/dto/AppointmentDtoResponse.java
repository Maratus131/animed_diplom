package com.example.animed.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class AppointmentDtoResponse {
    private UUID id;
    private UUID doctorId;
    private String doctorFirstName;
    private String doctorLastName;
    private UUID clientId;
    private UUID petId;
    private String petName;
    private LocalDateTime datetime;
    private String visitReason;
    private String status;
    private LocalDateTime createdAt;
}
