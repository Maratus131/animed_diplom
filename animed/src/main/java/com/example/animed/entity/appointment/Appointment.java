package com.example.animed.entity.appointment;

import com.example.animed.entity.client.Client;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.doctor.DoctorSlot;
import com.example.animed.entity.pet.Pet;
import com.example.animed.entity.service.ServiceCatalog;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.UUID;

@Entity
@Table(name = "appointment")
@Getter @Setter
public class Appointment {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_id")
    private Pet pet;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id")
    private ServiceCatalog service;

    @Column(nullable = false)
    private String visitReason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AppointmentStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AppointmentKind kind;

    @OneToOne(mappedBy = "appointment", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private PlannedAppointment plannedAppointment;

    @OneToOne(mappedBy = "appointment", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private ManualAppointment manualAppointment;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Date createdAt;

    @Column(name = "reminder_sent_at")
    private Date reminderSentAt;

    public Doctor getDoctor() {
        if (plannedAppointment != null && plannedAppointment.getSlot() != null) {
            return plannedAppointment.getSlot().getDoctor();
        }
        return manualAppointment == null ? null : manualAppointment.getDoctor();
    }

    public Client getClient() {
        return pet == null ? null : pet.getClient();
    }

    public Date getDatetime() {
        if (manualAppointment != null) {
            return manualAppointment.getDatetime();
        }
        if (plannedAppointment == null || plannedAppointment.getSlot() == null) {
            return null;
        }

        LocalDateTime appointmentDateTime = plannedAppointment.getSlot().getDate()
                .atTime(plannedAppointment.getSlot().getStartTime());
        return Timestamp.valueOf(appointmentDateTime);
    }

    public DoctorSlot getSlot() {
        return plannedAppointment == null ? null : plannedAppointment.getSlot();
    }
}
