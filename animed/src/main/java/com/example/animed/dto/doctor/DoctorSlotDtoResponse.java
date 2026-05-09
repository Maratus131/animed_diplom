package com.example.animed.dto.doctor;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record DoctorSlotDtoResponse(
        UUID id,
        UUID doctorId,
        String doctorFirstName,
        String doctorLastName,
        LocalDate date,
        LocalTime startTime,
        LocalTime endTime,
        String status
) {
}
