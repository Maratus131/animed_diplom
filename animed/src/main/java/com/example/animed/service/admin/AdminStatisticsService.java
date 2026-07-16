package com.example.animed.service.admin;

import com.example.animed.dto.admin.AdminAppointmentStatusStatsDto;
import com.example.animed.dto.admin.AdminDashboardStatsDto;
import com.example.animed.dto.admin.AdminDoctorAttendanceStatsDto;
import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.repository.appointment.AppointmentRepository;
import com.example.animed.repository.client.ClientRepository;
import com.example.animed.repository.doctor.DoctorRepository;
import com.example.animed.repository.pet.PetRepository;
import com.example.animed.repository.service.ServiceCatalogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminStatisticsService {

    private final AppointmentRepository appointmentRepository;
    private final ClientRepository clientRepository;
    private final PetRepository petRepository;
    private final DoctorRepository doctorRepository;
    private final ServiceCatalogRepository serviceCatalogRepository;

    public AdminDashboardStatsDto getDashboardStats() {
        List<Appointment> appointments = appointmentRepository.findAllDetailed();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime monthStart = now.withDayOfMonth(1).toLocalDate().atStartOfDay();
        LocalDateTime nextMonthStart = monthStart.plusMonths(1);

        long scheduledAppointments = appointments.stream()
                .filter(appointment -> isScheduledStatus(appointment.getStatus()))
                .count();
        long completedAppointments = appointments.stream()
                .filter(appointment -> appointment.getStatus() == AppointmentStatus.COMPLETED)
                .count();
        long cancelledAppointments = appointments.stream()
                .filter(appointment -> appointment.getStatus() == AppointmentStatus.CANCELLED)
                .count();

        List<Appointment> appointmentsThisMonth = appointments.stream()
                .filter(appointment -> isWithinMonth(appointment, monthStart, nextMonthStart))
                .toList();

        long completedThisMonth = appointmentsThisMonth.stream()
                .filter(appointment -> appointment.getStatus() == AppointmentStatus.COMPLETED)
                .count();
        long cancelledThisMonth = appointmentsThisMonth.stream()
                .filter(appointment -> appointment.getStatus() == AppointmentStatus.CANCELLED)
                .count();

        List<AdminAppointmentStatusStatsDto> statusBreakdown = List.of(AppointmentStatus.values()).stream()
                .map(status -> new AdminAppointmentStatusStatsDto(
                        status.name(),
                        appointments.stream().filter(appointment -> appointment.getStatus() == status).count()
                ))
                .toList();

        Map<UUID, Long> completedByDoctor = appointmentsThisMonth.stream()
                .filter(appointment -> appointment.getStatus() == AppointmentStatus.COMPLETED)
                .filter(appointment -> appointment.getDoctor() != null)
                .collect(Collectors.groupingBy(
                        appointment -> appointment.getDoctor().getDoctorId(),
                        Collectors.counting()
                ));

        List<AdminDoctorAttendanceStatsDto> topDoctors = completedByDoctor.entrySet().stream()
                .map(entry -> {
                    Appointment sampleAppointment = appointmentsThisMonth.stream()
                            .filter(appointment -> appointment.getDoctor() != null)
                            .filter(appointment -> appointment.getDoctor().getDoctorId().equals(entry.getKey()))
                            .findFirst()
                            .orElse(null);

                    String doctorName = sampleAppointment == null
                            ? "РќРµРёР·РІРµСЃС‚РЅС‹Р№ РІСЂР°С‡"
                            : (sampleAppointment.getDoctor().getLastName() + " " + sampleAppointment.getDoctor().getFirstName()).trim();

                    return new AdminDoctorAttendanceStatsDto(entry.getKey(), doctorName, entry.getValue());
                })
                .sorted(Comparator.comparingLong(AdminDoctorAttendanceStatsDto::completedAppointments).reversed())
                .limit(5)
                .toList();

        return new AdminDashboardStatsDto(
                clientRepository.count(),
                petRepository.count(),
                doctorRepository.count(),
                serviceCatalogRepository.count(),
                appointments.size(),
                scheduledAppointments,
                completedAppointments,
                cancelledAppointments,
                appointmentsThisMonth.size(),
                completedThisMonth,
                cancelledThisMonth,
                statusBreakdown,
                topDoctors
        );
    }

    private boolean isScheduledStatus(AppointmentStatus status) {
        return status == AppointmentStatus.NEW || status == AppointmentStatus.CONFIRMED;
    }

    private boolean isWithinMonth(Appointment appointment, LocalDateTime monthStart, LocalDateTime nextMonthStart) {
        Date datetime = appointment.getDatetime();
        if (datetime == null) {
            return false;
        }
        LocalDateTime appointmentDateTime = new Timestamp(datetime.getTime()).toLocalDateTime();
        return !appointmentDateTime.isBefore(monthStart) && appointmentDateTime.isBefore(nextMonthStart);
    }
}
