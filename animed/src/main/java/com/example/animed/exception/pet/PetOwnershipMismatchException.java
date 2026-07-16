package com.example.animed.exception.pet;

public class PetOwnershipMismatchException extends RuntimeException {
    public PetOwnershipMismatchException() {
        super("Pet does not belong to the specified client");
    }
}
