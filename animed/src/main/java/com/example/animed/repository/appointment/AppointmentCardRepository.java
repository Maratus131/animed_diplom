package com.example.animed.repository.appointment;

import com.example.animed.entity.appointment.AppointmentCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface AppointmentCardRepository extends JpaRepository<AppointmentCard, UUID> {
    Optional<AppointmentCard> findByAppointmentId(UUID appointmentId);
}
