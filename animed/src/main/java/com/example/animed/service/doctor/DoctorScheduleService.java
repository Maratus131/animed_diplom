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
        if (request.isActive()) {
            validateSchedule(request);
        }

        Doctor doctor = doctorService.getDoctorEntityById(doctorId);
        DoctorSchedule schedule = doctorScheduleRepository.findByDoctorDoctorIdAndDayOfWeek(doctorId, request.getDayOfWeek())
                .orElseGet(DoctorSchedule::new);

        schedule.setDoctor(doctor);
        schedule.setDayOfWeek(request.getDayOfWeek());
        if (request.isActive()) {
            schedule.setStartTime(request.getStartTime());
            schedule.setEndTime(request.getEndTime());
            schedule.setBreakStartTime(request.getBreakStartTime());
            schedule.setBreakEndTime(request.getBreakEndTime());
            schedule.setSlotDurationMinutes(request.getSlotDurationMinutes());
        } else {
            schedule.setStartTime(null);
            schedule.setEndTime(null);
            schedule.setBreakStartTime(null);
            schedule.setBreakEndTime(null);
            schedule.setSlotDurationMinutes(null);
        }
        schedule.setActive(request.isActive());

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
        if (request.getSlotDurationMinutes() == null || request.getSlotDurationMinutes() < 5) {
            throw new DoctorScheduleValidationException("Slot duration must be at least 5 minutes");
        }

        validateTimeRange(request.getStartTime(), request.getEndTime());
        validateBreakTimeRange(
                request.getStartTime(),
                request.getEndTime(),
                request.getBreakStartTime(),
                request.getBreakEndTime()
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
        DoctorScheduleDtoResponse response = new DoctorScheduleDtoResponse();
        response.setId(schedule.getId());
        response.setDoctorId(schedule.getDoctor().getDoctorId());
        response.setDayOfWeek(schedule.getDayOfWeek());
        response.setStartTime(schedule.getStartTime());
        response.setEndTime(schedule.getEndTime());
        response.setBreakStartTime(schedule.getBreakStartTime());
        response.setBreakEndTime(schedule.getBreakEndTime());
        response.setSlotDurationMinutes(schedule.getSlotDurationMinutes());
        response.setActive(schedule.isActive());
        return response;
    }
}
