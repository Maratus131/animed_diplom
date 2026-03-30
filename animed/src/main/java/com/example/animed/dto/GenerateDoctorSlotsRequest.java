package com.example.animed.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class GenerateDoctorSlotsRequest {
    @NotNull
    @FutureOrPresent
    private LocalDate date;

    @Min(5)
    private int slotDuration;
}
