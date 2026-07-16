package com.example.animed.service.appointment;

import com.example.animed.TestData;
import com.example.animed.configuration.MailProperties;
import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.user.User;
import com.example.animed.repository.appointment.AppointmentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AppointmentReminderServiceTest {
    @Mock
    AppointmentRepository repository;
    @Mock
    JavaMailSender mailSender;

    @Test
    void reminderDoesNothingWhenMailHostIsBlank() {
        AppointmentReminderService service = new AppointmentReminderService(repository, mailSender, new MailProperties("clinic@test.local"));
        ReflectionTestUtils.setField(service, "mailHost", "");

        service.sendUpcomingAppointmentReminders();

        verify(repository, never()).findUpcomingManualAppointments(any(), any(), any());
        verify(mailSender, never()).send(any(SimpleMailMessage.class));
    }

    @Test
    void reminderSendsEmailAndMarksAppointmentWhenClientHasEmail() {
        Appointment appointment = appointmentWithEmail(LocalDateTime.now().plusHours(2), "client@test.local");
        AppointmentReminderService service = new AppointmentReminderService(repository, mailSender, new MailProperties("clinic@test.local"));
        ReflectionTestUtils.setField(service, "mailHost", "localhost");
        when(repository.findUpcomingManualAppointments(any(), any(), any())).thenReturn(List.of(appointment));
        when(repository.findUpcomingPlannedAppointments(any(), any(), any())).thenReturn(List.of());

        service.sendUpcomingAppointmentReminders();

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(captor.capture());
        assertThat(captor.getValue().getTo()).containsExactly("client@test.local");
        assertThat(captor.getValue().getFrom()).isEqualTo("clinic@test.local");
        assertThat(appointment.getReminderSentAt()).isNotNull();
    }

    @Test
    void reminderSkipsAppointmentsWithoutClientEmail() {
        Appointment appointment = appointmentWithEmail(LocalDateTime.now().plusHours(2), " ");
        AppointmentReminderService service = new AppointmentReminderService(repository, mailSender, new MailProperties("clinic@test.local"));
        ReflectionTestUtils.setField(service, "mailHost", "localhost");
        when(repository.findUpcomingManualAppointments(any(), any(), any())).thenReturn(List.of(appointment));
        when(repository.findUpcomingPlannedAppointments(any(), any(), any())).thenReturn(List.of());

        service.sendUpcomingAppointmentReminders();

        verify(mailSender, never()).send(any(SimpleMailMessage.class));
        assertThat(appointment.getReminderSentAt()).isNull();
    }

    private Appointment appointmentWithEmail(LocalDateTime datetime, String email) {
        var doctor = TestData.doctor();
        var client = TestData.client();
        User user = TestData.user("client", "Client");
        user.setEmail(email);
        client.setUser(user);
        user.setClient(client);
        var pet = TestData.pet(client);
        var catalog = TestData.service(1L);
        return TestData.appointment(doctor, client, pet, catalog, datetime);
    }
}
