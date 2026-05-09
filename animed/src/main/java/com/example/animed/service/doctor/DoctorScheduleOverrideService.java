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

        boolean active = request.active() == null || request.active();

        Doctor doctor = doctorService.getDoctorEntityById(doctorId);
        DoctorScheduleOverride override = doctorScheduleOverrideRepository.findByDoctorDoctorIdAndDate(doctorId, request.date())
                .orElseGet(DoctorScheduleOverride::new);

        override.setDoctor(doctor);
        override.setDate(request.date());
        override.setActive(active);
        override.setStartTime(active ? request.startTime() : null);
        override.setEndTime(active ? request.endTime() : null);
        override.setBreakStartTime(active ? request.breakStartTime() : null);
        override.setBreakEndTime(active ? request.breakEndTime() : null);
        override.setSlotDurationMinutes(active ? request.slotDurationMinutes() : null);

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
        if (request.date() == null) {
            throw new DoctorScheduleValidationException("Schedule override date is required");
        }

        boolean active = request.active() == null || request.active();
        if (!active) {
            return;
        }

        if (request.startTime() == null || request.endTime() == null) {
            throw new DoctorScheduleValidationException("Override working hours are required for active days");
        }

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

    private DoctorScheduleOverrideDtoResponse mapToDto(DoctorScheduleOverride override) {
        return new DoctorScheduleOverrideDtoResponse(
                override.getId(),
                override.getDoctor().getDoctorId(),
                override.getDate(),
                override.isActive(),
                override.getStartTime(),
                override.getEndTime(),
                override.getBreakStartTime(),
                override.getBreakEndTime(),
                override.getSlotDurationMinutes()
        );
    }
}
