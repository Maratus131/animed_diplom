package com.example.animed.controller;

import com.example.animed.dto.AppointmentDtoResponse;
import com.example.animed.dto.CreateAppointmentDtoRequest;
import com.example.animed.service.AppointmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;

    @PostMapping
    public ResponseEntity<AppointmentDtoResponse> createAppointment(
            @Valid @RequestBody CreateAppointmentDtoRequest request) {
        return ResponseEntity.ok(appointmentService.createAppointment(request));
    }

    @GetMapping("/{appointmentId}")
    public ResponseEntity<AppointmentDtoResponse> getAppointmentById(@PathVariable UUID appointmentId) {
        return ResponseEntity.ok(appointmentService.getAppointmentById(appointmentId));
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<AppointmentDtoResponse>> getAppointmentsByClientId(@PathVariable UUID clientId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByClientId(clientId));
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<AppointmentDtoResponse>> getAppointmentsByDoctorId(@PathVariable UUID doctorId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByDoctorId(doctorId));
    }

    @PutMapping("/{appointmentId}/cancel")
    public ResponseEntity<AppointmentDtoResponse> cancelAppointment(
            @PathVariable UUID appointmentId,
            Authentication authentication
    ) {
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        return ResponseEntity.ok(appointmentService.cancelAppointment(appointmentId, authentication.getName(), isAdmin));
    }
}
