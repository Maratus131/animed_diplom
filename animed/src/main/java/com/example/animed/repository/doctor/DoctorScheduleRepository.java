package com.example.animed.repository.doctor;

import com.example.animed.entity.doctor.DoctorSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.DayOfWeek;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DoctorScheduleRepository extends JpaRepository<DoctorSchedule, UUID> {
    List<DoctorSchedule> findAllByDoctorDoctorIdOrderByDayOfWeek(UUID doctorId);

    Optional<DoctorSchedule> findByDoctorDoctorIdAndDayOfWeek(UUID doctorId, DayOfWeek dayOfWeek);
}
