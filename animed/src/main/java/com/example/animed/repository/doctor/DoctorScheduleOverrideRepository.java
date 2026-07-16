package com.example.animed.repository.doctor;

import com.example.animed.entity.doctor.DoctorScheduleOverride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DoctorScheduleOverrideRepository extends JpaRepository<DoctorScheduleOverride, UUID> {
    List<DoctorScheduleOverride> findAllByDoctorDoctorIdOrderByDate(UUID doctorId);

    Optional<DoctorScheduleOverride> findByDoctorDoctorIdAndDate(UUID doctorId, LocalDate date);
}
