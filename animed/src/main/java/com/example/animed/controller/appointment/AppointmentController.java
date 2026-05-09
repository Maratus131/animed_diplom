package com.example.animed.controller.appointment;

import com.example.animed.dto.appointment.AppointmentDtoResponse;
import com.example.animed.dto.appointment.CreateAppointmentDtoRequest;
import com.example.animed.service.appointment.AppointmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.AccessDeniedException;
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
            @Valid @RequestBody CreateAppointmentDtoRequest request,
            Authentication authentication) {
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        return ResponseEntity.ok(appointmentService.createAppointment(request, isAdmin));
    }

    @GetMapping("/{appointmentId}")
    public ResponseEntity<AppointmentDtoResponse> getAppointmentById(
            @PathVariable UUID appointmentId,
            Authentication authentication) {
        return ResponseEntity.ok(appointmentService.getAppointmentById(
                appointmentId,
                authentication.getName(),
                authentication.getAuthorities()
        ));
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<AppointmentDtoResponse>> getAppointmentsByClientId(
            @PathVariable UUID clientId,
            Authentication authentication) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByClientId(
                clientId,
                authentication.getName(),
                authentication.getAuthorities()
        ));
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<AppointmentDtoResponse>> getAppointmentsByDoctorId(
            @PathVariable UUID doctorId,
            Authentication authentication) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByDoctorId(
                doctorId,
                authentication.getName(),
                authentication.getAuthorities()
        ));
    }

    @PutMapping("/{appointmentId}/cancel")
    public ResponseEntity<AppointmentDtoResponse> cancelAppointment(
            @PathVariable UUID appointmentId,
            Authentication authentication
    ) {
        if (authentication == null) {
            throw new AccessDeniedException("Access denied");
        }
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        return ResponseEntity.ok(appointmentService.cancelAppointment(appointmentId, authentication.getName(), isAdmin));
    }

    @PutMapping("/{appointmentId}/complete")
    public ResponseEntity<AppointmentDtoResponse> completeAppointment(
            @PathVariable UUID appointmentId,
            Authentication authentication
    ) {
        if (authentication == null) {
            throw new AccessDeniedException("Access denied");
        }
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        return ResponseEntity.ok(appointmentService.completeAppointment(appointmentId, authentication.getName(), isAdmin));
    }

    @PutMapping("/{appointmentId}/no-show")
    public ResponseEntity<AppointmentDtoResponse> markAppointmentNoShow(
            @PathVariable UUID appointmentId,
            Authentication authentication
    ) {
        if (authentication == null) {
            throw new AccessDeniedException("Access denied");
        }
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        return ResponseEntity.ok(appointmentService.markAppointmentNoShow(appointmentId, authentication.getName(), isAdmin));
    }
}
