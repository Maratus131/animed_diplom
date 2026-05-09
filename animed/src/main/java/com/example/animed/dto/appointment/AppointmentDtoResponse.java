package com.example.animed.dto.appointment;

import lombok.Data;

import java.math.BigDecimal;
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
    private Long serviceId;
    private String serviceName;
    private BigDecimal servicePrice;
    private LocalDateTime datetime;
    private String visitReason;
    private String status;
    private LocalDateTime createdAt;
    private int durationMinutes;
    private boolean walkIn;
}
