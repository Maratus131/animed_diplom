package com.example.animed.service.appointment;

import com.example.animed.dto.appointment.CreateGuestAppointmentRequestDto;
import com.example.animed.dto.appointment.GuestAppointmentRequestDtoResponse;
import com.example.animed.entity.appointment.GuestAppointmentRequest;
import com.example.animed.entity.appointment.GuestAppointmentRequestStatus;
import com.example.animed.repository.appointment.GuestAppointmentRequestRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GuestAppointmentRequestService {
    private final GuestAppointmentRequestRepository guestAppointmentRequestRepository;

    @Transactional
    public GuestAppointmentRequestDtoResponse createRequest(CreateGuestAppointmentRequestDto request) {
        GuestAppointmentRequest entity = new GuestAppointmentRequest();
        entity.setFullName(request.fullName().trim());
        entity.setPhoneNumber(request.phoneNumber().trim());
        entity.setStatus(GuestAppointmentRequestStatus.NEW);

        GuestAppointmentRequest saved = guestAppointmentRequestRepository.save(entity);
        return mapToDto(saved);
    }

    public List<GuestAppointmentRequestDtoResponse> getAllRequests() {
        return guestAppointmentRequestRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    private GuestAppointmentRequestDtoResponse mapToDto(GuestAppointmentRequest request) {
        return new GuestAppointmentRequestDtoResponse(
                request.getId(),
                request.getFullName(),
                request.getPhoneNumber(),
                request.getStatus().name(),
                new Timestamp(request.getCreatedAt().getTime()).toLocalDateTime()
        );
    }
}
