package com.example.animed.exception.doctor;

import java.util.UUID;

public class DoctorDeletionNotAllowedException extends RuntimeException {
    public DoctorDeletionNotAllowedException(UUID doctorId) {
        super("Нельзя удалить врача: у него есть активные приемы (doctor_id=" + doctorId + ")");
    }
}
