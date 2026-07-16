package com.example.animed.controller.appointment;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.appointment.AppointmentCardDtoResponse;
import com.example.animed.dto.appointment.UpdateAppointmentCardRequest;
import com.example.animed.service.appointment.AppointmentCardService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/appointments")
@RequiredArgsConstructor
@ApiAccess(type = ApiAccessType.ROLES, roles = {"DOCTOR", "ADMIN"})
public class AppointmentCardController {

    private final AppointmentCardService appointmentCardService;

    @PostMapping("/{appointmentId}/card")
    public ResponseEntity<AppointmentCardDtoResponse> createCard(@PathVariable UUID appointmentId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(appointmentCardService.createCard(appointmentId));
    }

    @GetMapping("/{appointmentId}/card")
    public ResponseEntity<AppointmentCardDtoResponse> getCard(@PathVariable UUID appointmentId) {
        return ResponseEntity.ok(appointmentCardService.getCardByAppointmentId(appointmentId));
    }

    @PutMapping("/{appointmentId}/card")
    public ResponseEntity<AppointmentCardDtoResponse> updateCard(
            @PathVariable UUID appointmentId,
            @Valid @RequestBody UpdateAppointmentCardRequest request) {
        return ResponseEntity.ok(appointmentCardService.updateCard(appointmentId, request));
    }
}
