package com.example.animed.exception.doctor;

public class SpecializationNotFoundException extends RuntimeException {
    public SpecializationNotFoundException(Integer id) {
        super("Specialization with id " + id + " not found");
    }
}
