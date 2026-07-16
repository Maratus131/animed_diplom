package com.example.animed.dto.pet;

import jakarta.validation.constraints.NotBlank;

public record DeletePetPhotoDtoRequest(
        @NotBlank String photoUrl
) {
}
