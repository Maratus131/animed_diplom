package com.example.animed.dto.doctor;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record GenerateSlotsRequest(
        @NotNull @FutureOrPresent LocalDate date,
        @NotNull LocalTime workingHoursStart,
        @NotNull LocalTime workingHoursEnd,
        @Min(5) int slotDuration
) {
}
