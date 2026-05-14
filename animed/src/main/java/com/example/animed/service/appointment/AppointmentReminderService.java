package com.example.animed.service.appointment;

import com.example.animed.configuration.MailProperties;
import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.repository.appointment.AppointmentRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentReminderService {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm");

    private final AppointmentRepository appointmentRepository;
    private final JavaMailSender mailSender;
    private final MailProperties mailProperties;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void sendUpcomingAppointmentReminders() {
        if (mailHost == null || mailHost.isBlank()) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime reminderWindowEnd = now.plusHours(24);

        List<Appointment> appointments = new ArrayList<>();
        appointments.addAll(appointmentRepository.findUpcomingManualAppointments(
                List.of(AppointmentStatus.NEW, AppointmentStatus.CONFIRMED),
                Timestamp.valueOf(now),
                Timestamp.valueOf(reminderWindowEnd)
        ));
        appointments.addAll(appointmentRepository.findUpcomingPlannedAppointments(
                List.of(AppointmentStatus.NEW, AppointmentStatus.CONFIRMED),
                now.toLocalDate(),
                reminderWindowEnd.toLocalDate()
        ).stream()
                .filter(appointment -> isWithinReminderWindow(appointment, now, reminderWindowEnd))
                .toList());

        for (Appointment appointment : appointments) {
            if (!hasClientEmail(appointment)) {
                continue;
            }

            sendReminder(appointment);
            appointment.setReminderSentAt(new Date());
        }
    }

    private void sendReminder(Appointment appointment) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailProperties == null ? null : mailProperties.from());
        message.setTo(appointment.getClient().getUser().getEmail());
        message.setSubject("РќР°РїРѕРјРёРЅР°РЅРёРµ Рѕ Р·Р°РїРёСЃРё РІ Animed");
        message.setText(buildMessageText(appointment));
        mailSender.send(message);
    }

    private String buildMessageText(Appointment appointment) {
        String petName = appointment.getPet() == null ? "РІР°С€РµРіРѕ РїРёС‚РѕРјС†Р°" : appointment.getPet().getName();
        String doctorName = appointment.getDoctor() == null
                ? "РІСЂР°С‡"
                : (appointment.getDoctor().getLastName() + " " + appointment.getDoctor().getFirstName()).trim();
        String serviceName = appointment.getService() == null ? "РїСЂРёРµРј" : appointment.getService().getName();
        String datetime = toLocalDateTime(appointment).format(DATE_TIME_FORMATTER);

        return """
                Р—РґСЂР°РІСЃС‚РІСѓР№С‚Рµ!

                РќР°РїРѕРјРёРЅР°РµРј, С‡С‚Рѕ Сѓ %s Р·Р°РїР»Р°РЅРёСЂРѕРІР°РЅР° Р·Р°РїРёСЃСЊ РІ РІРµС‚РµСЂРёРЅР°СЂРЅСѓСЋ РєР»РёРЅРёРєСѓ Animed.

                Р”Р°С‚Р° Рё РІСЂРµРјСЏ: %s
                Р’СЂР°С‡: %s
                РЈСЃР»СѓРіР°: %s

                Р•СЃР»Рё РїР»Р°РЅС‹ РёР·РјРµРЅРёР»РёСЃСЊ, РїРѕР¶Р°Р»СѓР№СЃС‚Р°, РѕС‚РјРµРЅРёС‚Рµ Р·Р°РїРёСЃСЊ РІ Р»РёС‡РЅРѕРј РєР°Р±РёРЅРµС‚Рµ.
                """.formatted(petName, datetime, doctorName, serviceName);
    }

    private boolean isWithinReminderWindow(Appointment appointment, LocalDateTime windowStart, LocalDateTime windowEnd) {
        LocalDateTime appointmentDateTime = toLocalDateTime(appointment);
        return !appointmentDateTime.isBefore(windowStart) && !appointmentDateTime.isAfter(windowEnd);
    }

    private LocalDateTime toLocalDateTime(Appointment appointment) {
        Date datetime = appointment.getDatetime();
        if (datetime == null) {
            throw new IllegalStateException("Appointment datetime is not set");
        }
        return new Timestamp(datetime.getTime()).toLocalDateTime();
    }

    private boolean hasClientEmail(Appointment appointment) {
        return appointment != null
                && appointment.getClient() != null
                && appointment.getClient().getUser() != null
                && appointment.getClient().getUser().getEmail() != null
                && !appointment.getClient().getUser().getEmail().isBlank();
    }
}
