package com.example.animed.repository.appointment;

import com.example.animed.entity.appointment.AppointmentCard;
import com.example.animed.entity.appointment.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AppointmentCardRepository extends JpaRepository<AppointmentCard, UUID> {
    Optional<AppointmentCard> findByAppointmentId(UUID appointmentId);

    @Query("""
            select card
            from AppointmentCard card
            join fetch card.appointment appointment
            join fetch appointment.pet pet
            join fetch pet.client client
            left join fetch appointment.service service
            left join fetch appointment.manualAppointment manual
            left join fetch manual.doctor manualDoctor
            left join fetch manualDoctor.specialization
            left join fetch appointment.plannedAppointment planned
            left join fetch planned.slot slot
            left join fetch slot.doctor slotDoctor
            left join fetch slotDoctor.specialization
            left join fetch pet.breed breed
            left join fetch breed.species
            where appointment.id = :appointmentId
            """)
    Optional<AppointmentCard> findDetailedByAppointmentId(@Param("appointmentId") UUID appointmentId);

    @Query("""
            select card
            from AppointmentCard card
            join fetch card.appointment appointment
            join fetch appointment.pet pet
            join fetch pet.client client
            left join fetch pet.breed breed
            left join fetch breed.species
            left join fetch appointment.service service
            left join fetch appointment.manualAppointment manual
            left join fetch manual.doctor manualDoctor
            left join fetch manualDoctor.specialization
            left join fetch appointment.plannedAppointment planned
            left join fetch planned.slot slot
            left join fetch slot.doctor slotDoctor
            left join fetch slotDoctor.specialization
            where pet.petId = :petId and appointment.status = :status
            """)
    List<AppointmentCard> findAllByPetIdAndAppointmentStatus(
            @Param("petId") UUID petId,
            @Param("status") AppointmentStatus status
    );
}
