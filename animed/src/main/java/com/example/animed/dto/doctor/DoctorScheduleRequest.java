package com.example.animed.dto.doctor;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.time.DayOfWeek;
import java.time.LocalTime;

public record DoctorScheduleRequest(
        @NotNull DayOfWeek dayOfWeek,
        @NotNull LocalTime startTime,
        @NotNull LocalTime endTime,
        LocalTime breakStartTime,
        LocalTime breakEndTime,
        @NotNull @PositiveOrZero Integer slotDurationMinutes,
        Boolean active
) {
}
