package com.example.animed.service.doctor;

import com.example.animed.dto.doctor.DoctorScheduleOverrideDtoResponse;
import com.example.animed.dto.doctor.DoctorScheduleOverrideRequest;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.doctor.DoctorScheduleOverride;
import com.example.animed.exception.doctor.DoctorScheduleValidationException;
import com.example.animed.repository.doctor.DoctorScheduleOverrideRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DoctorScheduleOverrideService {

    private final DoctorScheduleOverrideRepository doctorScheduleOverrideRepository;
    private final DoctorService doctorService;

    public List<DoctorScheduleOverrideDtoResponse> getDoctorScheduleOverrides(UUID doctorId) {
        return doctorScheduleOverrideRepository.findAllByDoctorDoctorIdOrderByDate(doctorId).stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional
    public DoctorScheduleOverrideDtoResponse upsertDoctorScheduleOverride(UUID doctorId, DoctorScheduleOverrideRequest request) {
        validateOverrideRequest(request);

        Doctor doctor = doctorService.getDoctorEntityById(doctorId);
        DoctorScheduleOverride override = doctorScheduleOverrideRepository.findByDoctorDoctorIdAndDate(doctorId, request.getDate())
                .orElseGet(DoctorScheduleOverride::new);

        override.setDoctor(doctor);
        override.setDate(request.getDate());
        override.setActive(request.isActive());
        override.setStartTime(request.isActive() ? request.getStartTime() : null);
        override.setEndTime(request.isActive() ? request.getEndTime() : null);
        override.setBreakStartTime(request.isActive() ? request.getBreakStartTime() : null);
        override.setBreakEndTime(request.isActive() ? request.getBreakEndTime() : null);
        override.setSlotDurationMinutes(request.isActive() ? request.getSlotDurationMinutes() : null);

        return mapToDto(doctorScheduleOverrideRepository.save(override));
    }

    @Transactional
    public void deleteDoctorScheduleOverride(UUID doctorId, UUID overrideId) {
        DoctorScheduleOverride override = doctorScheduleOverrideRepository.findById(overrideId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor schedule override not found"));

        if (!override.getDoctor().getDoctorId().equals(doctorId)) {
            throw new IllegalArgumentException("Schedule override does not belong to this doctor");
        }

        doctorScheduleOverrideRepository.delete(override);
    }

    public DoctorScheduleOverride findOverrideForDate(UUID doctorId, LocalDate date) {
        return doctorScheduleOverrideRepository.findByDoctorDoctorIdAndDate(doctorId, date).orElse(null);
    }

    private void validateOverrideRequest(DoctorScheduleOverrideRequest request) {
        if (request.getDate() == null) {
            throw new DoctorScheduleValidationException("Schedule override date is required");
        }

        if (!request.isActive()) {
            return;
        }

        if (request.getStartTime() == null || request.getEndTime() == null) {
            throw new DoctorScheduleValidationException("Override working hours are required for active days");
        }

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

    private DoctorScheduleOverrideDtoResponse mapToDto(DoctorScheduleOverride override) {
        DoctorScheduleOverrideDtoResponse response = new DoctorScheduleOverrideDtoResponse();
        response.setId(override.getId());
        response.setDoctorId(override.getDoctor().getDoctorId());
        response.setDate(override.getDate());
        response.setActive(override.isActive());
        response.setStartTime(override.getStartTime());
        response.setEndTime(override.getEndTime());
        response.setBreakStartTime(override.getBreakStartTime());
        response.setBreakEndTime(override.getBreakEndTime());
        response.setSlotDurationMinutes(override.getSlotDurationMinutes());
        return response;
    }
}
