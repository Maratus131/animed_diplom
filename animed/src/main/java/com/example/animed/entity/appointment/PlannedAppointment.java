package com.example.animed.entity.appointment;

import com.example.animed.entity.doctor.DoctorSlot;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "planned_appointment")
@Getter
@Setter
public class PlannedAppointment {
    @Id
    private UUID appointmentId;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id", nullable = false)
    private Appointment appointment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "slot_id", nullable = false)
    private DoctorSlot slot;
}
