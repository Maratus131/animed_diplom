package com.example.animed.dto.doctor;

import jakarta.validation.constraints.FutureOrPresent;

import java.time.LocalDate;
import java.time.LocalTime;

public record DoctorScheduleOverrideRequest(
        @FutureOrPresent LocalDate date,
        Boolean active,
        LocalTime startTime,
        LocalTime endTime,
        LocalTime breakStartTime,
        LocalTime breakEndTime,
        Integer slotDurationMinutes
) {
}
