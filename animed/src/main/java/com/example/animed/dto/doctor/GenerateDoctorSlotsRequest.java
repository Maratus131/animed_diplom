package com.example.animed.dto.doctor;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record GenerateDoctorSlotsRequest(
        @NotNull @FutureOrPresent LocalDate dateFrom,
        @NotNull @FutureOrPresent LocalDate dateTo
) {
}
