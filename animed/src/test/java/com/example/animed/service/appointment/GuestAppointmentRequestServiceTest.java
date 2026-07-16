package com.example.animed.service.appointment;

import com.example.animed.dto.appointment.CreateGuestAppointmentRequestDto;
import com.example.animed.dto.appointment.ProcessGuestAppointmentRequestDto;
import com.example.animed.entity.appointment.GuestAppointmentRequest;
import com.example.animed.entity.appointment.GuestAppointmentRequestStatus;
import com.example.animed.exception.appointment.GuestAppointmentRequestNotFoundException;
import com.example.animed.repository.appointment.GuestAppointmentRequestRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GuestAppointmentRequestServiceTest {
    @Mock
    GuestAppointmentRequestRepository repository;

    @InjectMocks
    GuestAppointmentRequestService service;

    @Test
    void createRequestTrimsRequiredFieldsAndNormalizesSummary() {
        when(repository.saveAndFlush(any(GuestAppointmentRequest.class))).thenAnswer(invocation -> {
            GuestAppointmentRequest saved = invocation.getArgument(0);
            saved.setId(UUID.randomUUID());
            saved.setCreatedAt(Date.from(Instant.now()));
            return saved;
        });

        var result = service.createRequest(new CreateGuestAppointmentRequestDto(" Иван ", " +7999 ", "  кратко  "));

        assertThat(result.fullName()).isEqualTo("Иван");
        assertThat(result.phoneNumber()).isEqualTo("+7999");
        assertThat(result.chatSummary()).isEqualTo("кратко");
        assertThat(result.status()).isEqualTo("NEW");
    }

    @Test
    void processRequestSetsProcessedStatusAndComment() {
        UUID id = UUID.randomUUID();
        GuestAppointmentRequest entity = entity(id);
        when(repository.findById(id)).thenReturn(Optional.of(entity));
        when(repository.save(entity)).thenReturn(entity);

        var result = service.processRequest(id, new ProcessGuestAppointmentRequestDto("  готово  "));

        assertThat(result.status()).isEqualTo("PROCESSED");
        assertThat(result.adminComment()).isEqualTo("готово");
    }

    @Test
    void getAllRequestsMapsCreatedAtAndDeleteRequiresExistingEntity() {
        UUID id = UUID.randomUUID();
        when(repository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(entity(id)));

        assertThat(service.getAllRequests()).hasSize(1);

        when(repository.existsById(id)).thenReturn(false);
        assertThatThrownBy(() -> service.deleteRequest(id))
                .isInstanceOf(GuestAppointmentRequestNotFoundException.class);

        when(repository.existsById(id)).thenReturn(true);
        service.deleteRequest(id);
        verify(repository).deleteById(id);
    }

    private GuestAppointmentRequest entity(UUID id) {
        GuestAppointmentRequest request = new GuestAppointmentRequest();
        request.setId(id);
        request.setFullName("Иван");
        request.setPhoneNumber("+7999");
        request.setStatus(GuestAppointmentRequestStatus.NEW);
        request.setCreatedAt(Date.from(Instant.now()));
        return request;
    }
}
