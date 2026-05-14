package com.example.animed.entity.appointment;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "appointment_card")
@Getter
@Setter
public class AppointmentCard {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id", nullable = false, unique = true)
    private Appointment appointment;

    @Column(length = 2000)
    private String complaints;

    @Column(name = "inspection_result", length = 4000)
    private String inspectionResult;

    @Column(length = 2000)
    private String diagnosis;

    @Column(length = 4000)
    private String recommendations;

    @Column(length = 4000)
    private String treatment;

    @Column(name = "doctor_notes", length = 4000)
    private String doctorNotes;

    @Column(name = "vaccine_name", length = 255)
    private String vaccineName;

    @Column(name = "bot_summary", length = 2000)
    private String botSummary;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
