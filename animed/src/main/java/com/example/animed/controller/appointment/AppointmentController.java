package com.example.animed.controller.appointment;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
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
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "ADMIN"})
    public ResponseEntity<AppointmentDtoResponse> createAppointment(
            @Valid @RequestBody CreateAppointmentDtoRequest request,
            Authentication authentication) {
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        return ResponseEntity.ok(appointmentService.createAppointment(request, isAdmin));
    }

    @GetMapping("/{appointmentId}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "DOCTOR", "ADMIN"}, note = "Клиент и врач видят только связанные с ними записи.")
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
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "ADMIN"}, note = "Клиент видит только свои записи.")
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
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"DOCTOR", "ADMIN"}, note = "Врач видит только свои записи.")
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
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "ADMIN"}, note = "Клиент может отменить только свою запись.")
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
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"DOCTOR", "ADMIN"})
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
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"DOCTOR", "ADMIN"})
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
