package com.example.animed.exception.pet;

public class SpeciesNotFoundException extends RuntimeException {
    public SpeciesNotFoundException(String species) {
        super("Species with name " + species + " not found");
    }
}
