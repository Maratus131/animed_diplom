package com.example.animed.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class UpdatePetDtoRequest {
    @NotBlank
    private String petName;

    @NotNull
    private LocalDate birthday;

    private boolean sterilized;

    @Positive
    private double weight;

    @NotBlank
    private String breed;

    @NotBlank
    private String species;

    @NotNull
    private UUID ownerId;

    @NotBlank
    private String gender;
}
