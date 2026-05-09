package com.example.animed.controller.appointment;

import com.example.animed.dto.appointment.CreateGuestAppointmentRequestDto;
import com.example.animed.dto.appointment.GuestAppointmentRequestDtoResponse;
import com.example.animed.service.appointment.GuestAppointmentRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/guest-appointment-requests")
@RequiredArgsConstructor
public class GuestAppointmentRequestController {
    private final GuestAppointmentRequestService guestAppointmentRequestService;

    @PostMapping
    public ResponseEntity<GuestAppointmentRequestDtoResponse> createRequest(
            @Valid @RequestBody CreateGuestAppointmentRequestDto request
    ) {
        return ResponseEntity.ok(guestAppointmentRequestService.createRequest(request));
    }

    @GetMapping
    public ResponseEntity<List<GuestAppointmentRequestDtoResponse>> getAllRequests() {
        return ResponseEntity.ok(guestAppointmentRequestService.getAllRequests());
    }
}
