package com.example.animed.dto;

import jakarta.validation.constraints.FutureOrPresent;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class DoctorScheduleOverrideRequest {
    @FutureOrPresent
    private LocalDate date;

    private boolean active = true;

    private LocalTime startTime;

    private LocalTime endTime;

    private LocalTime breakStartTime;

    private LocalTime breakEndTime;

    private Integer slotDurationMinutes;
}
