package com.example.animed.exception.pet;

public class BreedNotFoundException extends RuntimeException {
    public BreedNotFoundException(Long id) {
        super("Breed with id " + id + " not found");
    }
}
