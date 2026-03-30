package com.example.animed.service;

import com.example.animed.dto.DoctorSlotDtoResponse;
import com.example.animed.dto.GenerateDoctorSlotsRequest;
import com.example.animed.entity.Doctor;
import com.example.animed.entity.DoctorSchedule;
import com.example.animed.entity.DoctorSlot;
import com.example.animed.entity.DoctorSlotStatus;
import com.example.animed.exception.DoctorSlotNotAvailableException;
import com.example.animed.repository.DoctorSlotRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DoctorSlotService {

    private final DoctorSlotRepository doctorSlotRepository;
    private final DoctorService doctorService;
    private final DoctorScheduleService doctorScheduleService;

    @Transactional
    public List<DoctorSlotDtoResponse> generateSlotsForDoctor(UUID doctorId, GenerateDoctorSlotsRequest request) {
        Doctor doctor = doctorService.getDoctorEntityById(doctorId);
        DoctorSchedule schedule = doctorScheduleService.getActiveScheduleForDate(doctorId, request.getDate());

        if (doctorSlotRepository.existsByDoctorDoctorIdAndDate(doctorId, request.getDate())) {
            return getSlotsByDoctorAndDate(doctorId, request.getDate());
        }

        LocalTime currentStart = schedule.getStartTime();
        while (!currentStart.plusMinutes(request.getSlotDuration()).isAfter(schedule.getEndTime())) {
            LocalTime currentEnd = currentStart.plusMinutes(request.getSlotDuration());
            DoctorSlot slot = new DoctorSlot();
            slot.setDoctor(doctor);
            slot.setDate(request.getDate());
            slot.setStartTime(currentStart);
            slot.setEndTime(currentEnd);
            slot.setStatus(DoctorSlotStatus.AVAILABLE);
            doctorSlotRepository.save(slot);
            currentStart = currentEnd;
        }

        return getSlotsByDoctorAndDate(doctorId, request.getDate());
    }

    public List<DoctorSlotDtoResponse> getSlotsByDoctorAndDate(UUID doctorId, LocalDate date) {
        return doctorSlotRepository.findAllByDoctorDoctorIdAndDateOrderByStartTime(doctorId, date).stream()
                .map(this::mapToDto)
                .toList();
    }

    public DoctorSlot getAvailableSlot(UUID slotId) {
        DoctorSlot slot = doctorSlotRepository.findById(slotId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor slot not found"));
        if (slot.getStatus() != DoctorSlotStatus.AVAILABLE) {
            throw new DoctorSlotNotAvailableException(slotId);
        }
        return slot;
    }

    public void markAsBooked(DoctorSlot slot) {
        slot.setStatus(DoctorSlotStatus.BOOKED);
        doctorSlotRepository.save(slot);
    }

    private DoctorSlotDtoResponse mapToDto(DoctorSlot slot) {
        DoctorSlotDtoResponse response = new DoctorSlotDtoResponse();
        response.setId(slot.getId());
        response.setDoctorId(slot.getDoctor().getDoctorId());
        response.setDoctorFirstName(slot.getDoctor().getFirstName());
        response.setDoctorLastName(slot.getDoctor().getLastName());
        response.setDate(slot.getDate());
        response.setStartTime(slot.getStartTime());
        response.setEndTime(slot.getEndTime());
        response.setStatus(slot.getStatus().name());
        return response;
    }
}
