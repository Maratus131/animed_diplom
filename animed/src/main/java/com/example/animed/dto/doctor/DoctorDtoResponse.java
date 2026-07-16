package com.example.animed.dto.doctor;

import java.util.UUID;

public record DoctorDtoResponse(
        UUID doctorId,
        String firstName,
        String lastName,
        UUID userId,
        Integer specializationId,
        String specializationName,
        String avatar
) {
}
