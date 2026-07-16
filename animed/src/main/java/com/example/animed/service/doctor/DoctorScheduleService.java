package com.example.animed.service.doctor;

import com.example.animed.dto.doctor.DoctorScheduleDtoResponse;
import com.example.animed.dto.doctor.DoctorScheduleRequest;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.doctor.DoctorSchedule;
import com.example.animed.exception.doctor.DoctorScheduleValidationException;
import com.example.animed.repository.doctor.DoctorScheduleRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DoctorScheduleService {

    private final DoctorScheduleRepository doctorScheduleRepository;
    private final DoctorService doctorService;

    public List<DoctorScheduleDtoResponse> getDoctorSchedules(UUID doctorId) {
        return doctorScheduleRepository.findAllByDoctorDoctorIdOrderByDayOfWeek(doctorId).stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional
    public DoctorScheduleDtoResponse upsertDoctorSchedule(UUID doctorId, DoctorScheduleRequest request) {
        boolean active = request.active() == null || request.active();

        if (active) {
            validateSchedule(request);
        }

        Doctor doctor = doctorService.getDoctorEntityById(doctorId);
        DoctorSchedule schedule = doctorScheduleRepository.findByDoctorDoctorIdAndDayOfWeek(doctorId, request.dayOfWeek())
                .orElseGet(DoctorSchedule::new);

        schedule.setDoctor(doctor);
        schedule.setDayOfWeek(request.dayOfWeek());
        if (active) {
            schedule.setStartTime(request.startTime());
            schedule.setEndTime(request.endTime());
            schedule.setBreakStartTime(request.breakStartTime());
            schedule.setBreakEndTime(request.breakEndTime());
            schedule.setSlotDurationMinutes(request.slotDurationMinutes());
        } else {
            schedule.setStartTime(null);
            schedule.setEndTime(null);
            schedule.setBreakStartTime(null);
            schedule.setBreakEndTime(null);
            schedule.setSlotDurationMinutes(null);
        }
        schedule.setActive(active);

        return mapToDto(doctorScheduleRepository.save(schedule));
    }

    public DoctorSchedule getActiveScheduleForDate(UUID doctorId, java.time.LocalDate date) {
        DoctorSchedule schedule = doctorScheduleRepository.findByDoctorDoctorIdAndDayOfWeek(doctorId, date.getDayOfWeek())
                .orElseThrow(() -> new IllegalArgumentException("Doctor has no schedule for this day"));

        if (!schedule.isActive()) {
            throw new IllegalArgumentException("Doctor is not available on this day");
        }

        return schedule;
    }

    public DoctorSchedule findScheduleByDoctorAndDayOfWeek(UUID doctorId, DayOfWeek dayOfWeek) {
        return doctorScheduleRepository.findByDoctorDoctorIdAndDayOfWeek(doctorId, dayOfWeek).orElse(null);
    }

    private void validateSchedule(DoctorScheduleRequest request) {
        if (request.slotDurationMinutes() == null || request.slotDurationMinutes() < 5) {
            throw new DoctorScheduleValidationException("Slot duration must be at least 5 minutes");
        }

        validateTimeRange(request.startTime(), request.endTime());
        validateBreakTimeRange(
                request.startTime(),
                request.endTime(),
                request.breakStartTime(),
                request.breakEndTime()
        );
    }

    private void validateTimeRange(LocalTime startTime, LocalTime endTime) {
        if (!startTime.isBefore(endTime)) {
            throw new DoctorScheduleValidationException("Schedule start time must be before end time");
        }
    }

    private void validateBreakTimeRange(
            LocalTime startTime,
            LocalTime endTime,
            LocalTime breakStartTime,
            LocalTime breakEndTime
    ) {
        boolean hasBreakStart = breakStartTime != null;
        boolean hasBreakEnd = breakEndTime != null;

        if (hasBreakStart != hasBreakEnd) {
            throw new DoctorScheduleValidationException("Break start and end time must be provided together");
        }

        if (!hasBreakStart) {
            return;
        }

        if (!breakStartTime.isBefore(breakEndTime)) {
            throw new DoctorScheduleValidationException("Break start time must be before break end time");
        }

        if (breakStartTime.isBefore(startTime) || breakEndTime.isAfter(endTime)) {
            throw new DoctorScheduleValidationException("Break must stay within doctor working hours");
        }
    }

    private DoctorScheduleDtoResponse mapToDto(DoctorSchedule schedule) {
        return new DoctorScheduleDtoResponse(
                schedule.getId(),
                schedule.getDoctor().getDoctorId(),
                schedule.getDayOfWeek(),
                schedule.getStartTime(),
                schedule.getEndTime(),
                schedule.getBreakStartTime(),
                schedule.getBreakEndTime(),
                schedule.getSlotDurationMinutes(),
                schedule.isActive()
        );
    }
}
