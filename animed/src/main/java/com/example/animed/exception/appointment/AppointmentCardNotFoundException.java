package com.example.animed.exception.appointment;

import java.util.UUID;

public class AppointmentCardNotFoundException extends RuntimeException {
    public AppointmentCardNotFoundException(UUID appointmentId) {
        super("Appointment card for appointment " + appointmentId + " not found");
    }
}
