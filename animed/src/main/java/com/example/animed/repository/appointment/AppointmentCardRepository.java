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
            join fetch appointment.doctor doctor
            join fetch doctor.specialization
            join fetch appointment.client client
            join fetch appointment.pet pet
            left join fetch pet.breed breed
            left join fetch breed.species
            left join fetch appointment.service service
            where pet.petId = :petId and appointment.status = :status
            order by appointment.datetime desc
            """)
    List<AppointmentCard> findAllByPetIdAndAppointmentStatus(
            @Param("petId") UUID petId,
            @Param("status") AppointmentStatus status
    );
}
