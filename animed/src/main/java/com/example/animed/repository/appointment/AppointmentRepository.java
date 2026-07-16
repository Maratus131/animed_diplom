package com.example.animed.repository.appointment;

import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentStatus;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {
    @Query("""
            select distinct a
            from Appointment a
            join fetch a.pet pet
            join fetch pet.client client
            left join fetch client.user
            left join fetch a.service service
            left join fetch a.manualAppointment manual
            left join fetch manual.doctor manualDoctor
            left join fetch manualDoctor.specialization
            left join fetch a.plannedAppointment planned
            left join fetch planned.slot slot
            left join fetch slot.doctor slotDoctor
            left join fetch slotDoctor.specialization
            where a.id = :appointmentId
            """)
    Optional<Appointment> findDetailedById(@Param("appointmentId") UUID appointmentId);

    @Query("""
            select distinct a
            from Appointment a
            join fetch a.pet pet
            join fetch pet.client client
            left join fetch client.user
            left join fetch a.service service
            left join fetch a.manualAppointment manual
            left join fetch manual.doctor manualDoctor
            left join fetch manualDoctor.specialization
            left join fetch a.plannedAppointment planned
            left join fetch planned.slot slot
            left join fetch slot.doctor slotDoctor
            left join fetch slotDoctor.specialization
            """)
    List<Appointment> findAllDetailed();

    @Query("""
            select distinct a
            from Appointment a
            join fetch a.pet pet
            join fetch pet.client client
            left join fetch client.user
            left join fetch a.service service
            left join fetch a.manualAppointment manual
            left join fetch manual.doctor manualDoctor
            left join fetch manualDoctor.specialization
            left join fetch a.plannedAppointment planned
            left join fetch planned.slot slot
            left join fetch slot.doctor slotDoctor
            left join fetch slotDoctor.specialization
            where client.clientId = :clientId
            """)
    List<Appointment> findAllByClientClientId(@Param("clientId") UUID clientId);

    @Query("""
            select distinct a
            from Appointment a
            join fetch a.pet pet
            join fetch pet.client client
            left join fetch client.user
            left join fetch a.service service
            left join fetch a.manualAppointment manual
            left join fetch manual.doctor manualDoctor
            left join fetch manualDoctor.specialization
            left join fetch a.plannedAppointment planned
            left join fetch planned.slot slot
            left join fetch slot.doctor slotDoctor
            left join fetch slotDoctor.specialization
            where pet.petId = :petId
            """)
    List<Appointment> findAllByPetPetId(@Param("petId") UUID petId);

    @Query("""
            select distinct a
            from Appointment a
            join fetch a.pet pet
            join fetch pet.client client
            left join fetch client.user
            left join fetch a.service service
            left join fetch a.manualAppointment manual
            left join fetch manual.doctor manualDoctor
            left join fetch manualDoctor.specialization
            left join fetch a.plannedAppointment planned
            left join fetch planned.slot slot
            left join fetch slot.doctor slotDoctor
            left join fetch slotDoctor.specialization
            where manualDoctor.doctorId = :doctorId or slotDoctor.doctorId = :doctorId
            """)
    List<Appointment> findAllByDoctorDoctorId(@Param("doctorId") UUID doctorId);

    @Query("""
            select (count(a) > 0)
            from Appointment a
            left join a.manualAppointment manual
            left join manual.doctor manualDoctor
            left join a.plannedAppointment planned
            left join planned.slot slot
            left join slot.doctor slotDoctor
            where manualDoctor.doctorId = :doctorId or slotDoctor.doctorId = :doctorId
            """)
    boolean existsByDoctorDoctorId(@Param("doctorId") UUID doctorId);

    @Query("""
            select (count(a) > 0)
            from Appointment a
            left join a.manualAppointment manual
            left join manual.doctor manualDoctor
            left join a.plannedAppointment planned
            left join planned.slot slot
            left join slot.doctor slotDoctor
            where a.status in :statuses
              and (manualDoctor.doctorId = :doctorId or slotDoctor.doctorId = :doctorId)
            """)
    boolean existsByDoctorDoctorIdAndStatusIn(
            @Param("doctorId") UUID doctorId,
            @Param("statuses") List<AppointmentStatus> statuses
    );

    @Query("""
            select a
            from Appointment a
            left join a.manualAppointment manual
            left join manual.doctor manualDoctor
            left join a.plannedAppointment planned
            left join planned.slot slot
            left join slot.doctor slotDoctor
            where a.status in :statuses
              and (manualDoctor.doctorId = :doctorId or slotDoctor.doctorId = :doctorId)
            """)
    List<Appointment> findAllByDoctorDoctorIdAndStatusIn(
            @Param("doctorId") UUID doctorId,
            @Param("statuses") List<AppointmentStatus> statuses
    );

    @Query("""
            select (count(a) > 0)
            from Appointment a
            join a.pet pet
            join pet.client client
            left join a.manualAppointment manual
            left join manual.doctor manualDoctor
            left join a.plannedAppointment planned
            left join planned.slot slot
            left join slot.doctor slotDoctor
            where client.clientId = :clientId
              and (manualDoctor.doctorId = :doctorId or slotDoctor.doctorId = :doctorId)
            """)
    boolean existsByDoctorDoctorIdAndClientClientId(
            @Param("doctorId") UUID doctorId,
            @Param("clientId") UUID clientId
    );

    @Query("""
            select (count(a) > 0)
            from Appointment a
            join a.pet pet
            left join a.manualAppointment manual
            left join manual.doctor manualDoctor
            left join a.plannedAppointment planned
            left join planned.slot slot
            left join slot.doctor slotDoctor
            where pet.petId = :petId
              and (manualDoctor.doctorId = :doctorId or slotDoctor.doctorId = :doctorId)
            """)
    boolean existsByDoctorDoctorIdAndPetPetId(
            @Param("doctorId") UUID doctorId,
            @Param("petId") UUID petId
    );

    @Query("""
            select distinct a
            from Appointment a
            join fetch a.pet pet
            join fetch pet.client client
            join fetch client.user
            left join fetch a.service service
            join fetch a.manualAppointment manual
            join fetch manual.doctor doctor
            left join fetch doctor.specialization
            where a.status in :statuses
              and a.reminderSentAt is null
              and manual.datetime between :dateFrom and :dateTo
            """)
    List<Appointment> findUpcomingManualAppointments(
            @Param("statuses") List<AppointmentStatus> statuses,
            @Param("dateFrom") Date dateFrom,
            @Param("dateTo") Date dateTo
    );

    @Query("""
            select distinct a
            from Appointment a
            join fetch a.pet pet
            join fetch pet.client client
            join fetch client.user
            left join fetch a.service service
            join fetch a.plannedAppointment planned
            join fetch planned.slot slot
            join fetch slot.doctor doctor
            left join fetch doctor.specialization
            where a.status in :statuses
              and a.reminderSentAt is null
              and slot.date between :dateFrom and :dateTo
            """)
    List<Appointment> findUpcomingPlannedAppointments(
            @Param("statuses") List<AppointmentStatus> statuses,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo
    );
}
