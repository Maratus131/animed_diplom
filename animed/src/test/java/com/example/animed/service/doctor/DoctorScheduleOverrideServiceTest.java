package com.example.animed.service.doctor;

import com.example.animed.TestData;
import com.example.animed.dto.doctor.DoctorScheduleOverrideRequest;
import com.example.animed.entity.doctor.DoctorScheduleOverride;
import com.example.animed.exception.doctor.DoctorScheduleValidationException;
import com.example.animed.repository.doctor.DoctorScheduleOverrideRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DoctorScheduleOverrideServiceTest {
    @Mock
    DoctorScheduleOverrideRepository repository;
    @Mock
    DoctorService doctorService;

    @InjectMocks
    DoctorScheduleOverrideService service;

    @Test
    void upsertActiveOverrideSavesCustomHours() {
        UUID doctorId = UUID.randomUUID();
        var doctor = TestData.doctor();
        LocalDate date = LocalDate.now().plusDays(2);
        when(doctorService.getDoctorEntityById(doctorId)).thenReturn(doctor);
        when(repository.findByDoctorDoctorIdAndDate(doctorId, date)).thenReturn(Optional.empty());
        when(repository.save(any(DoctorScheduleOverride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.upsertDoctorScheduleOverride(doctorId,
                new DoctorScheduleOverrideRequest(date, true, LocalTime.of(9, 0), LocalTime.of(12, 0), null, null, 30));

        assertThat(result.doctorId()).isEqualTo(doctor.getDoctorId());
        assertThat(result.active()).isTrue();
        assertThat(result.startTime()).isEqualTo(LocalTime.of(9, 0));
    }

    @Test
    void inactiveOverrideDoesNotRequireWorkingHours() {
        UUID doctorId = UUID.randomUUID();
        var doctor = TestData.doctor();
        LocalDate date = LocalDate.now().plusDays(2);
        when(doctorService.getDoctorEntityById(doctorId)).thenReturn(doctor);
        when(repository.findByDoctorDoctorIdAndDate(doctorId, date)).thenReturn(Optional.empty());
        when(repository.save(any(DoctorScheduleOverride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.upsertDoctorScheduleOverride(doctorId,
                new DoctorScheduleOverrideRequest(date, false, null, null, null, null, null));

        assertThat(result.active()).isFalse();
        assertThat(result.startTime()).isNull();
    }

    @Test
    void invalidOverrideThrowsValidationException() {
        assertThatThrownBy(() -> service.upsertDoctorScheduleOverride(UUID.randomUUID(),
                new DoctorScheduleOverrideRequest(null, true, null, null, null, null, null)))
                .isInstanceOf(DoctorScheduleValidationException.class);
    }

    @Test
    void deleteOverrideRequiresDoctorOwnership() {
        UUID ownerId = UUID.randomUUID();
        UUID otherDoctorId = UUID.randomUUID();
        UUID overrideId = UUID.randomUUID();
        var doctor = TestData.doctor();
        doctor.setDoctorId(ownerId);
        DoctorScheduleOverride override = new DoctorScheduleOverride();
        override.setId(overrideId);
        override.setDoctor(doctor);

        when(repository.findById(overrideId)).thenReturn(Optional.of(override));

        assertThatThrownBy(() -> service.deleteDoctorScheduleOverride(otherDoctorId, overrideId))
                .isInstanceOf(IllegalArgumentException.class);

        service.deleteDoctorScheduleOverride(ownerId, overrideId);
        verify(repository).delete(override);
    }
}
