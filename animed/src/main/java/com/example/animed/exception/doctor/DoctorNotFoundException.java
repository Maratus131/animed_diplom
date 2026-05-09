package com.example.animed.exception.doctor;

import java.util.UUID;

public class DoctorNotFoundException extends RuntimeException {
    public DoctorNotFoundException(UUID id) {
        super("Doctor with UUID " + id + " not found");
    }
}
