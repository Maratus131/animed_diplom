package com.example.animed.service.admin;

import com.example.animed.TestData;
import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.repository.appointment.AppointmentRepository;
import com.example.animed.repository.client.ClientRepository;
import com.example.animed.repository.doctor.DoctorRepository;
import com.example.animed.repository.pet.PetRepository;
import com.example.animed.repository.service.ServiceCatalogRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminStatisticsServiceTest {
    @Mock
    AppointmentRepository appointmentRepository;
    @Mock
    ClientRepository clientRepository;
    @Mock
    PetRepository petRepository;
    @Mock
    DoctorRepository doctorRepository;
    @Mock
    ServiceCatalogRepository serviceCatalogRepository;

    @InjectMocks
    AdminStatisticsService service;

    @Test
    void getDashboardStatsAggregatesAppointmentsAndTopDoctors() {
        var doctor = TestData.doctor();
        var client = TestData.client();
        var pet = TestData.pet(client);
        var catalog = TestData.service(1L);
        Appointment completed = TestData.appointment(doctor, client, pet, catalog, LocalDateTime.now().minusDays(2));
        completed.setStatus(AppointmentStatus.COMPLETED);
        Appointment cancelled = TestData.appointment(doctor, client, pet, catalog, LocalDateTime.now().minusDays(3));
        cancelled.setStatus(AppointmentStatus.CANCELLED);
        Appointment planned = TestData.appointment(doctor, client, pet, catalog, LocalDateTime.now().plusDays(1));
        planned.setStatus(AppointmentStatus.CONFIRMED);

        when(appointmentRepository.findAllDetailed()).thenReturn(List.of(completed, cancelled, planned));
        when(clientRepository.count()).thenReturn(7L);
        when(petRepository.count()).thenReturn(9L);
        when(doctorRepository.count()).thenReturn(3L);
        when(serviceCatalogRepository.count()).thenReturn(5L);

        var result = service.getDashboardStats();

        assertThat(result.totalClients()).isEqualTo(7);
        assertThat(result.totalPets()).isEqualTo(9);
        assertThat(result.totalAppointments()).isEqualTo(3);
        assertThat(result.scheduledAppointments()).isEqualTo(1);
        assertThat(result.completedAppointments()).isEqualTo(1);
        assertThat(result.cancelledAppointments()).isEqualTo(1);
        assertThat(result.statusBreakdown()).anySatisfy(status -> {
            assertThat(status.status()).isEqualTo("COMPLETED");
            assertThat(status.count()).isEqualTo(1);
        });
        assertThat(result.topDoctors()).hasSize(1);
        assertThat(result.topDoctors().get(0).doctorId()).isEqualTo(doctor.getDoctorId());
    }
}
