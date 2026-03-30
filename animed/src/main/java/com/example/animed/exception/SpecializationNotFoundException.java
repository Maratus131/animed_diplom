package com.example.animed.exception;

public class SpecializationNotFoundException extends RuntimeException {
    public SpecializationNotFoundException(Integer id) {
        super("Specialization with id " + id + " not found");
    }
}
