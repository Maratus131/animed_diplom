package com.example.animed.dto.pet;

import lombok.Data;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
public class PetDtoResponse {
    private UUID id;
    private String petName;
    private LocalDate birthday;
    private boolean sterilized;
    private boolean chipped;
    private double weight;
    private Long breedId;
    private String breedName;
    private UUID ownerId;
    private String avatarUrl;
    private List<String> photosUrl;
    private String gender;
}
