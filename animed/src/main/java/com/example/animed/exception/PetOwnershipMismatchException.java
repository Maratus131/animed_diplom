package com.example.animed.exception;

public class PetOwnershipMismatchException extends RuntimeException {
    public PetOwnershipMismatchException() {
        super("Pet does not belong to the specified client");
    }
}
