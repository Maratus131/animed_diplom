package com.example.animed.dto.pet;

import com.example.animed.entity.Gender;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class AddPetDtoRequest {
    @NotBlank
    private String petName;

    @NotNull
    private LocalDate birthday;

    private boolean sterilized;

    private boolean chipped;

    @Positive
    private double weight;

    @NotNull
    private String breed;

    @NotBlank
    private String species;

    @NotNull
    private UUID ownerId;

    @NotNull
    private Gender gender;
}
