package com.example.animed.dto.pet;

import com.example.animed.entity.Gender;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;

public record UpdatePetDtoRequest(
        @NotBlank String petName,
        @NotNull LocalDate birthday,
        boolean sterilized,
        @Positive double weight,
        boolean chipped,
        String breed,
        String species,
        @NotNull Gender gender
) {
}
