package com.example.animed.service.appointment;

import com.example.animed.TestData;
import com.example.animed.dto.appointment.CreateAppointmentDtoRequest;
import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentCard;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.service.ServiceCatalog;
import com.example.animed.entity.user.User;
import com.example.animed.repository.appointment.AppointmentCardRepository;
import com.example.animed.repository.appointment.AppointmentRepository;
import com.example.animed.repository.client.ClientRepository;
import com.example.animed.repository.doctor.DoctorRepository;
import com.example.animed.repository.pet.PetRepository;
import com.example.animed.repository.user.UserRepository;
import com.example.animed.service.doctor.DoctorSlotService;
import com.example.animed.service.service.ServiceCatalogService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {
    @Mock
    AppointmentRepository appointmentRepository;
    @Mock
    DoctorRepository doctorRepository;
    @Mock
    ClientRepository clientRepository;
    @Mock
    PetRepository petRepository;
    @Mock
    DoctorSlotService doctorSlotService;
    @Mock
    AppointmentCardRepository appointmentCardRepository;
    @Mock
    UserRepository userRepository;
    @Mock
    ServiceCatalogService serviceCatalogService;

    @InjectMocks
    AppointmentService service;

    @Test
    void createManualAppointmentValidatesRelationsAndSavesBotSummary() {
        var graph = graph(LocalDateTime.now().plusDays(1));
        when(clientRepository.findById(graph.client().getClientId())).thenReturn(Optional.of(graph.client()));
        when(petRepository.findById(graph.pet().getPetId())).thenReturn(Optional.of(graph.pet()));
        when(serviceCatalogService.getServiceEntityById(1L)).thenReturn(graph.catalog());
        when(doctorRepository.findById(graph.doctor().getDoctorId())).thenReturn(Optional.of(graph.doctor()));
        when(appointmentRepository.saveAndFlush(any(Appointment.class))).thenAnswer(invocation -> {
            Appointment appointment = invocation.getArgument(0);
            appointment.setId(UUID.randomUUID());
            appointment.setCreatedAt(Timestamp.valueOf(LocalDateTime.now()));
            return appointment;
        });
        when(appointmentCardRepository.findByAppointmentId(any())).thenReturn(Optional.empty());
        when(appointmentCardRepository.save(any(AppointmentCard.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.createAppointment(new CreateAppointmentDtoRequest(
                graph.doctor().getDoctorId(),
                graph.client().getClientId(),
                graph.pet().getPetId(),
                1L,
                LocalDateTime.now().plusDays(1),
                null,
                " Осмотр ",
                "  бот подсказал  "
        ), false);

        assertThat(result.status()).isEqualTo("NEW");
        assertThat(result.visitReason()).isEqualTo("Осмотр");
        assertThat(result.walkIn()).isTrue();
        verify(appointmentCardRepository).save(any(AppointmentCard.class));
    }

    @Test
    void createAppointmentRejectsPastManualDateAndDoctorWithoutService() {
        var graph = graph(LocalDateTime.now().plusDays(1));
        graph.doctor().getServices().clear();
        when(clientRepository.findById(graph.client().getClientId())).thenReturn(Optional.of(graph.client()));
        when(petRepository.findById(graph.pet().getPetId())).thenReturn(Optional.of(graph.pet()));
        when(serviceCatalogService.getServiceEntityById(1L)).thenReturn(graph.catalog());
        when(doctorRepository.findById(graph.doctor().getDoctorId())).thenReturn(Optional.of(graph.doctor()));

        assertThatThrownBy(() -> service.createAppointment(new CreateAppointmentDtoRequest(
                graph.doctor().getDoctorId(),
                graph.client().getClientId(),
                graph.pet().getPetId(),
                1L,
                LocalDateTime.now().plusDays(1),
                null,
                "Осмотр",
                null
        ), false)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void cancelAppointmentAllowsAdminAndRejectsCompletedAppointment() {
        var graph = graph(LocalDateTime.now().plusDays(1));
        Appointment appointment = graph.appointment();
        when(appointmentRepository.findDetailedById(appointment.getId())).thenReturn(Optional.of(appointment));
        when(appointmentRepository.saveAndFlush(appointment)).thenReturn(appointment);

        var cancelled = service.cancelAppointment(appointment.getId(), "admin", true);

        assertThat(cancelled.status()).isEqualTo("CANCELLED");

        appointment.setStatus(AppointmentStatus.COMPLETED);
        assertThatThrownBy(() -> service.cancelAppointment(appointment.getId(), "admin", true))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void completeAppointmentRequiresDoctorOrAdminAndCompleteCard() {
        var graph = graph(LocalDateTime.now().minusDays(1));
        Appointment appointment = graph.appointment();
        AppointmentCard card = completeCard(appointment);
        when(appointmentRepository.findDetailedById(appointment.getId())).thenReturn(Optional.of(appointment));
        when(appointmentCardRepository.findByAppointmentId(appointment.getId())).thenReturn(Optional.of(card));
        when(appointmentRepository.saveAndFlush(appointment)).thenReturn(appointment);

        var completed = service.completeAppointment(appointment.getId(), "admin", true);

        assertThat(completed.status()).isEqualTo("COMPLETED");

        appointment.setStatus(AppointmentStatus.NEW);
        User wrongDoctor = TestData.user("wrong", "Doctor");
        wrongDoctor.setDoctor(TestData.doctor());
        when(userRepository.findByLogin("wrong")).thenReturn(Optional.of(wrongDoctor));
        assertThatThrownBy(() -> service.completeAppointment(appointment.getId(), "wrong", false))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void noShowCanOnlyBeAppliedAfterAppointmentDatetime() {
        var graph = graph(LocalDateTime.now().minusDays(1));
        Appointment appointment = graph.appointment();
        when(appointmentRepository.findDetailedById(appointment.getId())).thenReturn(Optional.of(appointment));
        when(appointmentRepository.saveAndFlush(appointment)).thenReturn(appointment);

        assertThat(service.markAppointmentNoShow(appointment.getId(), "admin", true).status()).isEqualTo("NO_SHOW");

        var future = graph(LocalDateTime.now().plusDays(1)).appointment();
        when(appointmentRepository.findDetailedById(future.getId())).thenReturn(Optional.of(future));
        assertThatThrownBy(() -> service.markAppointmentNoShow(future.getId(), "admin", true))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void clientAccessIsRestrictedToOwnAppointments() {
        var graph = graph(LocalDateTime.now().plusDays(1));
        User owner = TestData.user("owner", "Client");
        owner.setClient(graph.client());
        graph.client().setUser(owner);
        when(appointmentRepository.findDetailedById(graph.appointment().getId())).thenReturn(Optional.of(graph.appointment()));
        when(userRepository.findByLogin("owner")).thenReturn(Optional.of(owner));

        assertThat(service.getAppointmentById(
                graph.appointment().getId(),
                "owner",
                List.of(new SimpleGrantedAuthority("ROLE_CLIENT"))
        ).id()).isEqualTo(graph.appointment().getId());

        User stranger = TestData.user("stranger", "Client");
        stranger.setClient(TestData.client());
        when(userRepository.findByLogin("stranger")).thenReturn(Optional.of(stranger));
        assertThatThrownBy(() -> service.getAppointmentById(
                graph.appointment().getId(),
                "stranger",
                List.of(new SimpleGrantedAuthority("ROLE_CLIENT"))
        )).isInstanceOf(AccessDeniedException.class);
    }

    private AppointmentCard completeCard(Appointment appointment) {
        AppointmentCard card = new AppointmentCard();
        card.setAppointment(appointment);
        card.setInspectionResult("Осмотр");
        card.setRecommendations("Рекомендации");
        card.setDoctorNotes("Заметки");
        card.setComplaints("Жалобы");
        card.setDiagnosis("Диагноз");
        card.setTreatment("Лечение");
        return card;
    }

    private TestGraph graph(LocalDateTime datetime) {
        Doctor doctor = TestData.doctor();
        var client = TestData.client();
        var pet = TestData.pet(client);
        ServiceCatalog catalog = TestData.service(1L);
        catalog.getDoctors().add(doctor);
        doctor.getServices().add(catalog);
        Appointment appointment = TestData.appointment(doctor, client, pet, catalog, datetime);
        return new TestGraph(doctor, client, pet, catalog, appointment);
    }

    private record TestGraph(
            Doctor doctor,
            com.example.animed.entity.client.Client client,
            com.example.animed.entity.pet.Pet pet,
            ServiceCatalog catalog,
            Appointment appointment
    ) {
    }
}
