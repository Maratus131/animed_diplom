package com.example.animed.dto.admin;

import java.util.List;

public record AdminDashboardStatsDto(
        long totalClients,
        long totalPets,
        long totalDoctors,
        long totalServices,
        long totalAppointments,
        long scheduledAppointments,
        long completedAppointments,
        long cancelledAppointments,
        long appointmentsThisMonth,
        long completedThisMonth,
        long cancelledThisMonth,
        List<AdminAppointmentStatusStatsDto> statusBreakdown,
        List<AdminDoctorAttendanceStatsDto> topDoctors
) {
}
