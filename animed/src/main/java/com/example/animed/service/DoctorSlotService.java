package com.example.animed.service;

import com.example.animed.dto.DoctorSlotDtoResponse;
import com.example.animed.dto.GenerateDoctorSlotsRequest;
import com.example.animed.entity.Doctor;
import com.example.animed.entity.DoctorSchedule;
import com.example.animed.entity.DoctorScheduleOverride;
import com.example.animed.entity.DoctorSlot;
import com.example.animed.entity.DoctorSlotStatus;
import com.example.animed.exception.DoctorSlotNotAvailableException;
import com.example.animed.repository.DoctorSlotRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoctorSlotService {

    private final DoctorSlotRepository doctorSlotRepository;
    private final DoctorService doctorService;
    private final DoctorScheduleService doctorScheduleService;
    private final DoctorScheduleOverrideService doctorScheduleOverrideService;

    @Transactional
    public List<DoctorSlotDtoResponse> generateSlotsForDoctor(UUID doctorId, GenerateDoctorSlotsRequest request) {
        if (request.getDateFrom().isAfter(request.getDateTo())) {
            throw new IllegalArgumentException("Date from must be before or equal to date to");
        }

        Doctor doctor = doctorService.getDoctorEntityById(doctorId);
        List<DoctorSlot> existingSlots = doctorSlotRepository.findAllByDoctorDoctorIdAndDateBetweenOrderByDateAscStartTimeAsc(
                doctorId,
                request.getDateFrom(),
                request.getDateTo()
        );

        List<DoctorSlot> availableSlots = existingSlots.stream()
                .filter(slot -> slot.getStatus() == DoctorSlotStatus.AVAILABLE)
                .toList();
        if (!availableSlots.isEmpty()) {
            doctorSlotRepository.deleteAllInBatch(availableSlots);
        }

        Map<LocalDate, List<DoctorSlot>> bookedSlotsByDate = existingSlots.stream()
                .filter(slot -> slot.getStatus() == DoctorSlotStatus.BOOKED)
                .collect(Collectors.groupingBy(DoctorSlot::getDate));

        List<DoctorSlot> generatedSlots = new ArrayList<>();

        for (LocalDate date = request.getDateFrom(); !date.isAfter(request.getDateTo()); date = date.plusDays(1)) {
            EffectiveSchedule schedule = resolveEffectiveSchedule(doctorId, date);
            if (schedule == null || !schedule.active()) {
                continue;
            }

            LocalTime currentStart = schedule.startTime();
            while (!currentStart.plusMinutes(schedule.slotDurationMinutes()).isAfter(schedule.endTime())) {
                LocalTime currentEnd = currentStart.plusMinutes(schedule.slotDurationMinutes());

                if (isOverlappingBreak(schedule, currentStart, currentEnd)
                        || isOverlappingBookedSlot(bookedSlotsByDate.get(date), currentStart, currentEnd)) {
                    currentStart = currentEnd;
                    continue;
                }

                DoctorSlot slot = new DoctorSlot();
                slot.setDoctor(doctor);
                slot.setDate(date);
                slot.setStartTime(currentStart);
                slot.setEndTime(currentEnd);
                slot.setStatus(DoctorSlotStatus.AVAILABLE);
                generatedSlots.add(slot);

                currentStart = currentEnd;
            }
        }

        if (!generatedSlots.isEmpty()) {
            doctorSlotRepository.saveAll(generatedSlots);
        }

        return doctorSlotRepository.findAllByDoctorDoctorIdAndDateBetweenOrderByDateAscStartTimeAsc(
                doctorId,
                request.getDateFrom(),
                request.getDateTo()
        ).stream().map(this::mapToDto).toList();
    }

    public List<DoctorSlotDtoResponse> getSlotsByDoctorAndDate(UUID doctorId, LocalDate date) {
        return doctorSlotRepository.findAllByDoctorDoctorIdAndDateOrderByStartTime(doctorId, date).stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<LocalDate> getAvailableSlotDatesByDoctorAndRange(UUID doctorId, LocalDate dateFrom, LocalDate dateTo) {
        if (dateFrom.isAfter(dateTo)) {
            throw new IllegalArgumentException("Date from must be before or equal to date to");
        }

        return doctorSlotRepository.findAllByDoctorDoctorIdAndDateBetweenAndStatusOrderByDateAscStartTimeAsc(
                        doctorId,
                        dateFrom,
                        dateTo,
                        DoctorSlotStatus.AVAILABLE
                ).stream()
                .map(DoctorSlot::getDate)
                .distinct()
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

    public void markAsAvailable(DoctorSlot slot) {
        slot.setStatus(DoctorSlotStatus.AVAILABLE);
        doctorSlotRepository.save(slot);
    }

    private EffectiveSchedule resolveEffectiveSchedule(UUID doctorId, LocalDate date) {
        DoctorScheduleOverride override = doctorScheduleOverrideService.findOverrideForDate(doctorId, date);
        if (override != null) {
            return new EffectiveSchedule(
                    override.isActive(),
                    override.getStartTime(),
                    override.getEndTime(),
                    override.getBreakStartTime(),
                    override.getBreakEndTime(),
                    override.getSlotDurationMinutes()
            );
        }

        DoctorSchedule schedule = doctorScheduleService.findScheduleByDoctorAndDayOfWeek(doctorId, date.getDayOfWeek());
        if (schedule == null) {
            return null;
        }

        return new EffectiveSchedule(
                schedule.isActive(),
                schedule.getStartTime(),
                schedule.getEndTime(),
                schedule.getBreakStartTime(),
                schedule.getBreakEndTime(),
                schedule.getSlotDurationMinutes()
        );
    }

    private boolean isOverlappingBreak(EffectiveSchedule schedule, LocalTime startTime, LocalTime endTime) {
        if (schedule.breakStartTime() == null || schedule.breakEndTime() == null) {
            return false;
        }

        return startTime.isBefore(schedule.breakEndTime()) && endTime.isAfter(schedule.breakStartTime());
    }

    private boolean isOverlappingBookedSlot(List<DoctorSlot> bookedSlots, LocalTime startTime, LocalTime endTime) {
        if (bookedSlots == null || bookedSlots.isEmpty()) {
            return false;
        }

        return bookedSlots.stream().anyMatch(slot ->
                startTime.isBefore(slot.getEndTime()) && endTime.isAfter(slot.getStartTime())
        );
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

    private record EffectiveSchedule(
            boolean active,
            LocalTime startTime,
            LocalTime endTime,
            LocalTime breakStartTime,
            LocalTime breakEndTime,
            Integer slotDurationMinutes
    ) {
    }
}
