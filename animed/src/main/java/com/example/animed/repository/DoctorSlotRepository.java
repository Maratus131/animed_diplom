package com.example.animed.repository;

import com.example.animed.entity.DoctorSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface DoctorSlotRepository extends JpaRepository<DoctorSlot, UUID> {
    boolean existsByDoctorDoctorIdAndDate(UUID doctorId, LocalDate date);

    List<DoctorSlot> findAllByDoctorDoctorIdAndDateOrderByStartTime(UUID doctorId, LocalDate date);

    List<DoctorSlot> findAllByDateOrderByStartTime(LocalDate date);
}
