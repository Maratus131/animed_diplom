package com.example.animed.dto.appointment;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class GuestAppointmentRequestDtoResponse {
    private UUID id;
    private String fullName;
    private String phoneNumber;
    private String status;
    private LocalDateTime createdAt;
}
