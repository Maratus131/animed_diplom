package com.example.animed.exception;

public class SpeciesNotFoundException extends RuntimeException {
    public SpeciesNotFoundException(String species) {
        super("Species with name " + species + " not found");
    }
}
