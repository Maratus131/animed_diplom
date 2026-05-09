package com.example.animed.dto.doctor;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class GenerateSlotsRequest {
    @NotNull
    @FutureOrPresent
    private LocalDate date;

    @NotNull
    private LocalTime workingHoursStart;

    @NotNull
    private LocalTime workingHoursEnd;

    @Min(5)
    private int slotDuration;
}
