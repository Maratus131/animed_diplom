package com.example.animed.exception.appointment;

import java.util.UUID;

public class AppointmentNotFoundException extends RuntimeException {
    public AppointmentNotFoundException(UUID id) {
        super("Appointment with UUID " + id + " not found");
    }
}
