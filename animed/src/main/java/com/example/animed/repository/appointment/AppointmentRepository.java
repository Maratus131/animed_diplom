package com.example.animed.repository.appointment;

import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {
    List<Appointment> findAllByClientClientId(UUID clientId);

    List<Appointment> findAllByDoctorDoctorId(UUID doctorId);

    List<Appointment> findAllByPetPetIdOrderByDatetimeDesc(UUID petId);

    boolean existsByDoctorDoctorId(UUID doctorId);

    boolean existsByDoctorDoctorIdAndStatusIn(UUID doctorId, List<AppointmentStatus> statuses);

    List<Appointment> findAllByDoctorDoctorIdAndStatusIn(UUID doctorId, List<AppointmentStatus> statuses);

    boolean existsByDoctorDoctorIdAndClientClientId(UUID doctorId, UUID clientId);
}
