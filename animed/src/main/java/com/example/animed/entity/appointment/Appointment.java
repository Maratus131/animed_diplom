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
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id")
    private Client client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_id")
    private Pet pet;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id")
    private ServiceCatalog service;

    @Column(nullable = false)
    private Date datetime;

    @Column(name = "bot_summary", length = 2000)
    private String botSummary;

    @Column(nullable = false)
    private String visitReason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AppointmentStatus status;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "slot_id", unique = true)
    private DoctorSlot slot;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Date createdAt;
}
