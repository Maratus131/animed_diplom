package com.example.animed.service.doctor;

import com.example.animed.TestData;
import com.example.animed.dto.doctor.DoctorScheduleRequest;
import com.example.animed.entity.doctor.DoctorSchedule;
import com.example.animed.exception.doctor.DoctorScheduleValidationException;
import com.example.animed.repository.doctor.DoctorScheduleRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DoctorScheduleServiceTest {
    @Mock
    DoctorScheduleRepository repository;
    @Mock
    DoctorService doctorService;

    @InjectMocks
    DoctorScheduleService service;

    @Test
    void upsertActiveScheduleValidatesAndSavesWorkingHours() {
        UUID doctorId = UUID.randomUUID();
        var doctor = TestData.doctor();
        when(doctorService.getDoctorEntityById(doctorId)).thenReturn(doctor);
        when(repository.findByDoctorDoctorIdAndDayOfWeek(doctorId, DayOfWeek.MONDAY)).thenReturn(Optional.empty());
        when(repository.save(any(DoctorSchedule.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var request = new DoctorScheduleRequest(
                DayOfWeek.MONDAY,
                LocalTime.of(9, 0),
                LocalTime.of(18, 0),
                LocalTime.of(13, 0),
                LocalTime.of(14, 0),
                30,
                true
        );

        var result = service.upsertDoctorSchedule(doctorId, request);

        assertThat(result.doctorId()).isEqualTo(doctor.getDoctorId());
        assertThat(result.dayOfWeek()).isEqualTo(DayOfWeek.MONDAY);
        assertThat(result.active()).isTrue();
    }

    @Test
    void upsertInactiveScheduleClearsTimes() {
        UUID doctorId = UUID.randomUUID();
        var doctor = TestData.doctor();
        when(doctorService.getDoctorEntityById(doctorId)).thenReturn(doctor);
        when(repository.findByDoctorDoctorIdAndDayOfWeek(doctorId, DayOfWeek.TUESDAY)).thenReturn(Optional.empty());
        when(repository.save(any(DoctorSchedule.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.upsertDoctorSchedule(doctorId,
                new DoctorScheduleRequest(DayOfWeek.TUESDAY, null, null, null, null, null, false));

        assertThat(result.active()).isFalse();
        assertThat(result.startTime()).isNull();
        assertThat(result.slotDurationMinutes()).isNull();
    }

    @Test
    void invalidActiveScheduleThrowsValidationException() {
        UUID doctorId = UUID.randomUUID();
        var request = new DoctorScheduleRequest(
                DayOfWeek.MONDAY,
                LocalTime.of(18, 0),
                LocalTime.of(9, 0),
                null,
                null,
                30,
                true
        );

        assertThatThrownBy(() -> service.upsertDoctorSchedule(doctorId, request))
                .isInstanceOf(DoctorScheduleValidationException.class);
    }

    @Test
    void getActiveScheduleForDateRequiresConfiguredActiveDay() {
        UUID doctorId = UUID.randomUUID();
        DoctorSchedule inactive = new DoctorSchedule();
        inactive.setActive(false);
        when(repository.findByDoctorDoctorIdAndDayOfWeek(doctorId, LocalDate.now().getDayOfWeek()))
                .thenReturn(Optional.of(inactive));

        assertThatThrownBy(() -> service.getActiveScheduleForDate(doctorId, LocalDate.now()))
                .isInstanceOf(IllegalArgumentException.class);

        verify(repository).findByDoctorDoctorIdAndDayOfWeek(doctorId, LocalDate.now().getDayOfWeek());
    }

    @Test
    void getDoctorSchedulesMapsRepositoryResult() {
        UUID doctorId = UUID.randomUUID();
        DoctorSchedule schedule = new DoctorSchedule();
        schedule.setDoctor(TestData.doctor());
        schedule.setDayOfWeek(DayOfWeek.FRIDAY);
        schedule.setStartTime(LocalTime.of(10, 0));
        schedule.setEndTime(LocalTime.of(11, 0));
        schedule.setSlotDurationMinutes(15);
        schedule.setActive(true);
        when(repository.findAllByDoctorDoctorIdOrderByDayOfWeek(doctorId)).thenReturn(List.of(schedule));

        assertThat(service.getDoctorSchedules(doctorId)).hasSize(1);
    }
}
