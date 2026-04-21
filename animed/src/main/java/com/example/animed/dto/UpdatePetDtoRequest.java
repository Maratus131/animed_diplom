package com.example.animed.dto;

import com.example.animed.entity.Gender;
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

    private boolean chipped;

    private String breed;

    private String species;

    @NotNull
    private Gender gender;
}
