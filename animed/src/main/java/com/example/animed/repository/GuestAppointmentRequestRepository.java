package com.example.animed.repository;

import com.example.animed.entity.GuestAppointmentRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface GuestAppointmentRequestRepository extends JpaRepository<GuestAppointmentRequest, UUID> {
    List<GuestAppointmentRequest> findAllByOrderByCreatedAtDesc();
}
