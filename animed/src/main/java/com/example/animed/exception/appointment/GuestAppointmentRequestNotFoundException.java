package com.example.animed.exception.appointment;

import java.util.UUID;

public class GuestAppointmentRequestNotFoundException extends RuntimeException {
    public GuestAppointmentRequestNotFoundException(UUID id) {
        super("Guest appointment request with id " + id + " not found");
    }
}
