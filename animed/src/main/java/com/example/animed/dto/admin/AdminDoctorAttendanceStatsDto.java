package com.example.animed.dto.admin;

import java.util.UUID;

public record AdminDoctorAttendanceStatsDto(
        UUID doctorId,
        String doctorName,
        long completedAppointments
) {
}
