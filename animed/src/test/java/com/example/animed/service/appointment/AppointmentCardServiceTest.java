package com.example.animed.service.appointment;

import com.example.animed.TestData;
import com.example.animed.dto.appointment.UpdateAppointmentCardRequest;
import com.example.animed.entity.appointment.AppointmentCard;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.exception.appointment.AppointmentCardNotFoundException;
import com.example.animed.repository.appointment.AppointmentCardRepository;
import com.example.animed.repository.appointment.AppointmentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AppointmentCardServiceTest {
    @Mock
    AppointmentCardRepository cardRepository;
    @Mock
    AppointmentRepository appointmentRepository;

    @InjectMocks
    AppointmentCardService service;

    @Test
    void createCardCreatesWhenMissingAndReturnsDetailedCard() {
        var appointment = appointment();
        AppointmentCard saved = card(appointment.getId());
        saved.setAppointment(appointment);
        when(appointmentRepository.findDetailedById(appointment.getId())).thenReturn(Optional.of(appointment));
        when(cardRepository.findByAppointmentId(appointment.getId())).thenReturn(Optional.empty());
        when(cardRepository.save(any(AppointmentCard.class))).thenReturn(saved);
        when(cardRepository.findDetailedByAppointmentId(appointment.getId())).thenReturn(Optional.of(saved));

        var result = service.createCard(appointment.getId());

        assertThat(result.appointmentId()).isEqualTo(appointment.getId());
        assertThat(result.petName()).isEqualTo("Барсик");
    }

    @Test
    void updateCardTrimsBlankFieldsToNullAndRejectsFinishedAppointment() {
        var appointment = appointment();
        AppointmentCard card = card(appointment.getId());
        card.setAppointment(appointment);
        when(appointmentRepository.findDetailedById(appointment.getId())).thenReturn(Optional.of(appointment));
        when(cardRepository.findByAppointmentId(appointment.getId())).thenReturn(Optional.of(card));
        when(cardRepository.findDetailedByAppointmentId(appointment.getId())).thenReturn(Optional.of(card));

        var result = service.updateCard(appointment.getId(),
                new UpdateAppointmentCardRequest("  жалобы  ", "  ", "диагноз", "рекомендации", "лечение", "заметки", null));

        assertThat(result.complaints()).isEqualTo("жалобы");
        assertThat(result.inspectionResult()).isNull();

        appointment.setStatus(AppointmentStatus.COMPLETED);
        assertThatThrownBy(() -> service.updateCard(appointment.getId(),
                new UpdateAppointmentCardRequest(null, null, null, null, null, null, null)))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void getCardThrowsWhenMissing() {
        UUID appointmentId = UUID.randomUUID();
        when(cardRepository.findDetailedByAppointmentId(appointmentId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getCardByAppointmentId(appointmentId))
                .isInstanceOf(AppointmentCardNotFoundException.class);
    }

    private com.example.animed.entity.appointment.Appointment appointment() {
        var doctor = TestData.doctor();
        var client = TestData.client();
        var pet = TestData.pet(client);
        var catalog = TestData.service(1L);
        return TestData.appointment(doctor, client, pet, catalog, LocalDateTime.now().plusDays(1));
    }

    private AppointmentCard card(UUID appointmentId) {
        AppointmentCard card = new AppointmentCard();
        card.setId(UUID.randomUUID());
        card.setCreatedAt(LocalDateTime.now().minusHours(1));
        card.setUpdatedAt(LocalDateTime.now());
        card.setComplaints("жалобы");
        return card;
    }
}
