package com.example.animed.service;

import com.example.animed.dto.DoctorScheduleDtoResponse;
import com.example.animed.dto.DoctorScheduleRequest;
import com.example.animed.entity.Doctor;
import com.example.animed.entity.DoctorSchedule;
import com.example.animed.exception.DoctorScheduleValidationException;
import com.example.animed.repository.DoctorScheduleRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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
        validateSchedule(request);

        Doctor doctor = doctorService.getDoctorEntityById(doctorId);
        DoctorSchedule schedule = doctorScheduleRepository.findByDoctorDoctorIdAndDayOfWeek(doctorId, request.getDayOfWeek())
                .orElseGet(DoctorSchedule::new);

        schedule.setDoctor(doctor);
        schedule.setDayOfWeek(request.getDayOfWeek());
        schedule.setStartTime(request.getStartTime());
        schedule.setEndTime(request.getEndTime());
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

    private void validateSchedule(DoctorScheduleRequest request) {
        if (!request.getStartTime().isBefore(request.getEndTime())) {
            throw new DoctorScheduleValidationException("Schedule start time must be before end time");
        }
    }

    private DoctorScheduleDtoResponse mapToDto(DoctorSchedule schedule) {
        DoctorScheduleDtoResponse response = new DoctorScheduleDtoResponse();
        response.setId(schedule.getId());
        response.setDoctorId(schedule.getDoctor().getDoctorId());
        response.setDayOfWeek(schedule.getDayOfWeek());
        response.setStartTime(schedule.getStartTime());
        response.setEndTime(schedule.getEndTime());
        response.setActive(schedule.isActive());
        return response;
    }
}
