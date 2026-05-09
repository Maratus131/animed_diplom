package com.example.animed.dto.doctor;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Data
public class DoctorScheduleOverrideDtoResponse {
    private UUID id;
    private UUID doctorId;
    private LocalDate date;
    private boolean active;
    private LocalTime startTime;
    private LocalTime endTime;
    private LocalTime breakStartTime;
    private LocalTime breakEndTime;
    private Integer slotDurationMinutes;
}
