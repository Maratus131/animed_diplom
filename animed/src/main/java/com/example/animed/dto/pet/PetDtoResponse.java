package com.example.animed.dto.pet;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record PetDtoResponse(
        UUID id,
        String petName,
        LocalDate birthday,
        boolean sterilized,
        boolean chipped,
        double weight,
        Long breedId,
        String breedName,
        UUID ownerId,
        String avatarUrl,
        List<String> photosUrl,
        String gender
) {
}
