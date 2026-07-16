package com.example.animed.exception.doctor;

import java.util.UUID;

public class DoctorSlotNotAvailableException extends RuntimeException {
    public DoctorSlotNotAvailableException(UUID slotId) {
        super("Doctor slot " + slotId + " is not available");
    }
}
