package com.example.animed.dto.pet;

import com.example.animed.entity.Gender;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;
import java.util.UUID;

public record AddPetDtoRequest(
        @NotBlank String petName,
        @NotNull LocalDate birthday,
        boolean sterilized,
        boolean chipped,
        @Positive double weight,
        @NotNull String breed,
        @NotBlank String species,
        @NotNull UUID ownerId,
        @NotNull Gender gender
) {
}
