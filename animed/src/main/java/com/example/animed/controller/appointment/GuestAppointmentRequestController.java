package com.example.animed.controller.appointment;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.appointment.CreateGuestAppointmentRequestDto;
import com.example.animed.dto.appointment.GuestAppointmentRequestDtoResponse;
import com.example.animed.dto.appointment.ProcessGuestAppointmentRequestDto;
import com.example.animed.service.appointment.GuestAppointmentRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/guest-appointment-requests")
@RequiredArgsConstructor
public class GuestAppointmentRequestController {
    private final GuestAppointmentRequestService guestAppointmentRequestService;

    @PostMapping
    @ApiAccess(type = ApiAccessType.PUBLIC)
    public ResponseEntity<GuestAppointmentRequestDtoResponse> createRequest(
            @Valid @RequestBody CreateGuestAppointmentRequestDto request
    ) {
        return ResponseEntity.ok(guestAppointmentRequestService.createRequest(request));
    }

    @GetMapping
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<List<GuestAppointmentRequestDtoResponse>> getAllRequests() {
        return ResponseEntity.ok(guestAppointmentRequestService.getAllRequests());
    }

    @PatchMapping("/{requestId}/process")
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<GuestAppointmentRequestDtoResponse> processRequest(
            @PathVariable UUID requestId,
            @Valid @RequestBody ProcessGuestAppointmentRequestDto request
    ) {
        return ResponseEntity.ok(guestAppointmentRequestService.processRequest(requestId, request));
    }

    @DeleteMapping("/{requestId}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<Void> deleteRequest(@PathVariable UUID requestId) {
        guestAppointmentRequestService.deleteRequest(requestId);
        return ResponseEntity.noContent().build();
    }
}
