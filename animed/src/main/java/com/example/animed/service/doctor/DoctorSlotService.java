package com.example.animed.service.doctor;

import com.example.animed.dto.doctor.DoctorSlotDtoResponse;
import com.example.animed.dto.doctor.GenerateDoctorSlotsRequest;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.doctor.DoctorSchedule;
import com.example.animed.entity.doctor.DoctorScheduleOverride;
import com.example.animed.entity.doctor.DoctorSlot;
import com.example.animed.entity.doctor.DoctorSlotStatus;
import com.example.animed.exception.doctor.DoctorSlotNotAvailableException;
import com.example.animed.repository.doctor.DoctorSlotRepository;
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
        if (request.dateFrom().isAfter(request.dateTo())) {
            throw new IllegalArgumentException("Date from must be before or equal to date to");
        }

        Doctor doctor = doctorService.getDoctorEntityById(doctorId);
        List<DoctorSlot> existingSlots = doctorSlotRepository.findAllByDoctorDoctorIdAndDateBetweenOrderByDateAscStartTimeAsc(
                doctorId,
                request.dateFrom(),
                request.dateTo()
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

        for (LocalDate date = request.dateFrom(); !date.isAfter(request.dateTo()); date = date.plusDays(1)) {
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
                request.dateFrom(),
                request.dateTo()
        ).stream().map(this::mapToDto).toList();
    }

    public List<DoctorSlotDtoResponse> getSlotsByDoctorAndDate(UUID doctorId, LocalDate date) {
        return doctorSlotRepository.findAllByDoctorDoctorIdAndDateOrderByStartTime(doctorId, date).stream()
                .filter(this::isBookableSlot)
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
                .filter(this::isBookableSlot)
                .map(DoctorSlot::getDate)
                .distinct()
                .toList();
    }

    public DoctorSlot getAvailableSlot(UUID slotId) {
        DoctorSlot slot = doctorSlotRepository.findById(slotId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor slot not found"));
        if (!isBookableSlot(slot)) {
            throw new DoctorSlotNotAvailableException(slotId);
        }
        return slot;
    }

    public void markAsBooked(DoctorSlot slot) {
        slot.setStatus(DoctorSlotStatus.BOOKED);
        doctorSlotRepository.save(slot);
    }

    @Transactional
    public List<DoctorSlot> reserveSlots(UUID startSlotId, int durationMinutes) {
        // Найти стартовый слот по ID
        DoctorSlot startSlot = doctorSlotRepository.findById(startSlotId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor slot not found"));

        // Проверить, что он AVAILABLE
        if (!isBookableSlot(startSlot)) {
            throw new DoctorSlotNotAvailableException(startSlotId);
        }

        // Определить slotDurationMinutes
        EffectiveSchedule schedule = resolveEffectiveSchedule(startSlot.getDoctor().getDoctorId(), startSlot.getDate());
        if (schedule == null) {
            throw new IllegalArgumentException("No schedule found for this slot date");
        }
        int slotDurationMinutes = schedule.slotDurationMinutes();

        // Посчитать количество слотов, которые нужны
        int slotsNeeded = (int) Math.ceil((double) durationMinutes / slotDurationMinutes);

        // Получить список слотов этого врача на эту дату, начиная со стартового слота
        List<DoctorSlot> allSlotsForDate = doctorSlotRepository.findAllByDoctorDoctorIdAndDateOrderByStartTime(
                startSlot.getDoctor().getDoctorId(),
                startSlot.getDate()
        );

        // Найти индекс стартового слота
        int startIndex = -1;
        for (int i = 0; i < allSlotsForDate.size(); i++) {
            if (allSlotsForDate.get(i).getId().equals(startSlotId)) {
                startIndex = i;
                break;
            }
        }

        if (startIndex == -1) {
            throw new IllegalArgumentException("Start slot not found in schedule");
        }

        // Проверить, что есть нужное количество слотов подряд и они все AVAILABLE
        if (startIndex + slotsNeeded > allSlotsForDate.size()) {
            throw new IllegalArgumentException("Not enough available slots for requested duration");
        }

        List<DoctorSlot> slotsToReserve = allSlotsForDate.subList(startIndex, startIndex + slotsNeeded);

        // Проверить, что все слоты AVAILABLE и нет разрывов по времени
        for (int i = 0; i < slotsToReserve.size(); i++) {
            DoctorSlot slot = slotsToReserve.get(i);
            if (!isBookableSlot(slot)) {
                throw new DoctorSlotNotAvailableException(slot.getId());
            }

            // Проверить непрерывность: end одного слота == start следующего
            if (i > 0) {
                DoctorSlot prevSlot = slotsToReserve.get(i - 1);
                if (!prevSlot.getEndTime().equals(slot.getStartTime())) {
                    throw new IllegalArgumentException("Slots are not continuous in time");
                }
            }
        }

        // Пометить все слоты как BOOKED
        for (DoctorSlot slot : slotsToReserve) {
            slot.setStatus(DoctorSlotStatus.BOOKED);
        }
        doctorSlotRepository.saveAll(slotsToReserve);

        return slotsToReserve;
    }

    public void markAsAvailable(DoctorSlot slot) {
        slot.setStatus(DoctorSlotStatus.AVAILABLE);
        doctorSlotRepository.save(slot);
    }

    @Transactional
    public void releaseSlots(UUID startSlotId, int durationMinutes) {
        DoctorSlot startSlot = doctorSlotRepository.findById(startSlotId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor slot not found"));

        EffectiveSchedule schedule = resolveEffectiveSchedule(startSlot.getDoctor().getDoctorId(), startSlot.getDate());
        if (schedule == null) {
            throw new IllegalArgumentException("No schedule found for this slot date");
        }

        int slotDurationMinutes = schedule.slotDurationMinutes();
        int slotsNeeded = (int) Math.ceil((double) durationMinutes / slotDurationMinutes);

        List<DoctorSlot> allSlotsForDate = doctorSlotRepository.findAllByDoctorDoctorIdAndDateOrderByStartTime(
                startSlot.getDoctor().getDoctorId(),
                startSlot.getDate()
        );

        int startIndex = -1;
        for (int i = 0; i < allSlotsForDate.size(); i++) {
            if (allSlotsForDate.get(i).getId().equals(startSlotId)) {
                startIndex = i;
                break;
            }
        }

        if (startIndex == -1) {
            throw new IllegalArgumentException("Start slot not found in schedule");
        }

        int endIndexExclusive = Math.min(startIndex + slotsNeeded, allSlotsForDate.size());
        List<DoctorSlot> slotsToRelease = allSlotsForDate.subList(startIndex, endIndexExclusive);

        for (DoctorSlot slot : slotsToRelease) {
            slot.setStatus(DoctorSlotStatus.AVAILABLE);
        }

        if (!slotsToRelease.isEmpty()) {
            doctorSlotRepository.saveAll(slotsToRelease);
        }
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

    private boolean isBookableSlot(DoctorSlot slot) {
        if (slot.getStatus() != DoctorSlotStatus.AVAILABLE) {
            return false;
        }

        LocalDate today = LocalDate.now();
        if (slot.getDate().isBefore(today)) {
            return false;
        }

        return !slot.getDate().isEqual(today) || slot.getStartTime().isAfter(LocalTime.now());
    }

    private DoctorSlotDtoResponse mapToDto(DoctorSlot slot) {
        return new DoctorSlotDtoResponse(
                slot.getId(),
                slot.getDoctor().getDoctorId(),
                slot.getDoctor().getFirstName(),
                slot.getDoctor().getLastName(),
                slot.getDate(),
                slot.getStartTime(),
                slot.getEndTime(),
                slot.getStatus().name()
        );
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
