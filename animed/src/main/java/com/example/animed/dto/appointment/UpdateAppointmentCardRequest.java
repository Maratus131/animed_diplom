package com.example.animed.dto.appointment;

public record UpdateAppointmentCardRequest(
        String complaints,
        String inspectionResult,
        String diagnosis,
        String recommendations,
        String treatment,
        String doctorNotes,
        String vaccineName
) {
}
