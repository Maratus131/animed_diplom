package com.example.animed.dto.doctor;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Data
public class DoctorSlotDtoResponse {
    private UUID id;
    private UUID doctorId;
    private String doctorFirstName;
    private String doctorLastName;
    private LocalDate date;
    private LocalTime startTime;
    private LocalTime endTime;
    private String status;
}
