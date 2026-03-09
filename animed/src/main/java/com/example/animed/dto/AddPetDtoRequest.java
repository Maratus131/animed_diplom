package com.example.animed.dto;

import lombok.Data;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
public class AddPetDtoRequest {
    private String petName;
    private LocalDate birthday;
    private boolean sterilized;
    private double weight;
    private Long breedId;
    private UUID ownerId;
    private String gender;
}
