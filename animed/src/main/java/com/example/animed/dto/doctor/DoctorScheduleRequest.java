package com.example.animed.dto.doctor;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.time.DayOfWeek;
import java.time.LocalTime;

@Data
public class DoctorScheduleRequest {
    @NotNull
    private DayOfWeek dayOfWeek;

    @NotNull
    private LocalTime startTime;

    @NotNull
    private LocalTime endTime;

    private LocalTime breakStartTime;

    private LocalTime breakEndTime;

    @NotNull
    @PositiveOrZero
    private Integer slotDurationMinutes;

    private boolean active = true;
}
