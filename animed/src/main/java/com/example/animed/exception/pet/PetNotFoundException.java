package com.example.animed.exception.pet;

import java.util.UUID;

public class PetNotFoundException extends RuntimeException {
    public PetNotFoundException(UUID id) {
        super("Pet with UUID " + id + " not found");
    }
}
