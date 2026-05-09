package com.example.animed.dto.pet;

import jakarta.validation.constraints.NotBlank;

public record AddDiaryNoteRequest(
        @NotBlank String note
) {
}
