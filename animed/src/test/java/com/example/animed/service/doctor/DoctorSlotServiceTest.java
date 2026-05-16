package com.example.animed.service.doctor;

import com.example.animed.TestData;
import com.example.animed.dto.doctor.GenerateDoctorSlotsRequest;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.doctor.DoctorSchedule;
import com.example.animed.entity.doctor.DoctorSlot;
import com.example.animed.entity.doctor.DoctorSlotStatus;
import com.example.animed.exception.doctor.DoctorSlotNotAvailableException;
import com.example.animed.repository.doctor.DoctorSlotRepository;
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
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DoctorSlotServiceTest {
    @Mock
    DoctorSlotRepository repository;
    @Mock
    DoctorService doctorService;
    @Mock
    DoctorScheduleService scheduleService;
    @Mock
    DoctorScheduleOverrideService overrideService;

    @InjectMocks
    DoctorSlotService service;

    @Test
    void generateSlotsRemovesAvailableSlotsKeepsBookedAndSkipsBreak() {
        Doctor doctor = TestData.doctor();
        UUID doctorId = doctor.getDoctorId();
        LocalDate date = next(DayOfWeek.MONDAY);
        DoctorSlot staleAvailable = slot(doctor, date, 8, DoctorSlotStatus.AVAILABLE);
        DoctorSlot booked = slot(doctor, date, 10, DoctorSlotStatus.BOOKED);

        DoctorSchedule schedule = new DoctorSchedule();
        schedule.setActive(true);
        schedule.setStartTime(LocalTime.of(9, 0));
        schedule.setEndTime(LocalTime.of(12, 0));
        schedule.setBreakStartTime(LocalTime.of(10, 0));
        schedule.setBreakEndTime(LocalTime.of(10, 30));
        schedule.setSlotDurationMinutes(30);

        when(doctorService.getDoctorEntityById(doctorId)).thenReturn(doctor);
        when(repository.findAllByDoctorDoctorIdAndDateBetweenOrderByDateAscStartTimeAsc(doctorId, date, date))
                .thenReturn(List.of(staleAvailable, booked))
                .thenAnswer(invocation -> {
                    DoctorSlot nine = slot(doctor, date, 9, DoctorSlotStatus.AVAILABLE);
                    DoctorSlot eleven = slot(doctor, date, 11, DoctorSlotStatus.AVAILABLE);
                    return List.of(booked, nine, eleven);
                });
        when(overrideService.findOverrideForDate(doctorId, date)).thenReturn(null);
        when(scheduleService.findScheduleByDoctorAndDayOfWeek(doctorId, DayOfWeek.MONDAY)).thenReturn(schedule);

        var result = service.generateSlotsForDoctor(doctorId, new GenerateDoctorSlotsRequest(date, date));

        verify(repository).deleteAllInBatch(List.of(staleAvailable));
        verify(repository).saveAll(anyList());
        assertThat(result).hasSize(3);
    }

    @Test
    void reserveSlotsBooksContinuousSlotsForServiceDuration() {
        Doctor doctor = TestData.doctor();
        LocalDate date = LocalDate.now().plusDays(2);
        DoctorSlot first = slot(doctor, date, 9, DoctorSlotStatus.AVAILABLE);
        DoctorSlot second = slot(doctor, date, 9, 30, DoctorSlotStatus.AVAILABLE);
        DoctorSchedule schedule = new DoctorSchedule();
        schedule.setActive(true);
        schedule.setSlotDurationMinutes(30);

        when(repository.findById(first.getId())).thenReturn(Optional.of(first));
        when(overrideService.findOverrideForDate(doctor.getDoctorId(), date)).thenReturn(null);
        when(scheduleService.findScheduleByDoctorAndDayOfWeek(doctor.getDoctorId(), date.getDayOfWeek())).thenReturn(schedule);
        when(repository.findAllByDoctorDoctorIdAndDateOrderByStartTime(doctor.getDoctorId(), date)).thenReturn(List.of(first, second));

        var reserved = service.reserveSlots(first.getId(), 60);

        assertThat(reserved).containsExactly(first, second);
        assertThat(first.getStatus()).isEqualTo(DoctorSlotStatus.BOOKED);
        assertThat(second.getStatus()).isEqualTo(DoctorSlotStatus.BOOKED);
        verify(repository).saveAll(List.of(first, second));
    }

    @Test
    void getAvailableSlotRejectsBookedOrPastSlots() {
        DoctorSlot booked = slot(TestData.doctor(), LocalDate.now().plusDays(1), 9, DoctorSlotStatus.BOOKED);
        when(repository.findById(booked.getId())).thenReturn(Optional.of(booked));

        assertThatThrownBy(() -> service.getAvailableSlot(booked.getId()))
                .isInstanceOf(DoctorSlotNotAvailableException.class);
    }

    @Test
    void releaseSlotsMarksNeededSlotsAvailable() {
        Doctor doctor = TestData.doctor();
        LocalDate date = LocalDate.now().plusDays(2);
        DoctorSlot first = slot(doctor, date, 9, DoctorSlotStatus.BOOKED);
        DoctorSlot second = slot(doctor, date, 9, 30, DoctorSlotStatus.BOOKED);
        DoctorSchedule schedule = new DoctorSchedule();
        schedule.setActive(true);
        schedule.setSlotDurationMinutes(30);

        when(repository.findById(first.getId())).thenReturn(Optional.of(first));
        when(overrideService.findOverrideForDate(doctor.getDoctorId(), date)).thenReturn(null);
        when(scheduleService.findScheduleByDoctorAndDayOfWeek(doctor.getDoctorId(), date.getDayOfWeek())).thenReturn(schedule);
        when(repository.findAllByDoctorDoctorIdAndDateOrderByStartTime(doctor.getDoctorId(), date)).thenReturn(List.of(first, second));

        service.releaseSlots(first.getId(), 60);

        assertThat(first.getStatus()).isEqualTo(DoctorSlotStatus.AVAILABLE);
        assertThat(second.getStatus()).isEqualTo(DoctorSlotStatus.AVAILABLE);
        verify(repository).saveAll(List.of(first, second));
    }

    @Test
    void availableDatesValidateRangeAndFilterPastSlots() {
        UUID doctorId = UUID.randomUUID();
        LocalDate from = LocalDate.now().plusDays(1);
        LocalDate to = from.plusDays(3);
        when(repository.findAllByDoctorDoctorIdAndDateBetweenAndStatusOrderByDateAscStartTimeAsc(
                doctorId, from, to, DoctorSlotStatus.AVAILABLE))
                .thenReturn(List.of(
                        slot(TestData.doctor(), from, 9, DoctorSlotStatus.AVAILABLE),
                        slot(TestData.doctor(), from.plusDays(1), 9, DoctorSlotStatus.AVAILABLE)
                ));

        assertThat(service.getAvailableSlotDatesByDoctorAndRange(doctorId, from, to))
                .containsExactly(from, from.plusDays(1));
        assertThatThrownBy(() -> service.getAvailableSlotDatesByDoctorAndRange(doctorId, to, from))
                .isInstanceOf(IllegalArgumentException.class);
    }

    private LocalDate next(DayOfWeek dayOfWeek) {
        LocalDate date = LocalDate.now().plusDays(1);
        while (date.getDayOfWeek() != dayOfWeek) {
            date = date.plusDays(1);
        }
        return date;
    }

    private DoctorSlot slot(Doctor doctor, LocalDate date, int hour, DoctorSlotStatus status) {
        return slot(doctor, date, hour, 0, status);
    }

    private DoctorSlot slot(Doctor doctor, LocalDate date, int hour, int minute, DoctorSlotStatus status) {
        DoctorSlot slot = new DoctorSlot();
        slot.setId(UUID.randomUUID());
        slot.setDoctor(doctor);
        slot.setDate(date);
        slot.setStartTime(LocalTime.of(hour, minute));
        slot.setEndTime(slot.getStartTime().plusMinutes(30));
        slot.setStatus(status);
        return slot;
    }
}
