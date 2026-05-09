package com.example.animed.dto.doctor;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record DoctorScheduleOverrideDtoResponse(
        UUID id,
        UUID doctorId,
        LocalDate date,
        boolean active,
        LocalTime startTime,
        LocalTime endTime,
        LocalTime breakStartTime,
        LocalTime breakEndTime,
        Integer slotDurationMinutes
) {
}
