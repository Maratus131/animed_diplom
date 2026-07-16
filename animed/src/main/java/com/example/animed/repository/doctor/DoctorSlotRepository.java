package com.example.animed.repository.doctor;

import com.example.animed.entity.doctor.DoctorSlot;
import com.example.animed.entity.doctor.DoctorSlotStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface DoctorSlotRepository extends JpaRepository<DoctorSlot, UUID> {
    boolean existsByDoctorDoctorIdAndDate(UUID doctorId, LocalDate date);

    List<DoctorSlot> findAllByDoctorDoctorIdAndDateOrderByStartTime(UUID doctorId, LocalDate date);

    List<DoctorSlot> findAllByDoctorDoctorId(UUID doctorId);

    List<DoctorSlot> findAllByDoctorDoctorIdAndDateBetweenOrderByDateAscStartTimeAsc(UUID doctorId, LocalDate dateFrom, LocalDate dateTo);

    List<DoctorSlot> findAllByDoctorDoctorIdAndDateBetweenAndStatusOrderByDateAscStartTimeAsc(UUID doctorId, LocalDate dateFrom, LocalDate dateTo, DoctorSlotStatus status);

    List<DoctorSlot> findAllByDateOrderByStartTime(LocalDate date);
}
