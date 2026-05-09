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
        entity.setFullName(request.getFullName().trim());
        entity.setPhoneNumber(request.getPhoneNumber().trim());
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
        GuestAppointmentRequestDtoResponse response = new GuestAppointmentRequestDtoResponse();
        response.setId(request.getId());
        response.setFullName(request.getFullName());
        response.setPhoneNumber(request.getPhoneNumber());
        response.setStatus(request.getStatus().name());
        response.setCreatedAt(new Timestamp(request.getCreatedAt().getTime()).toLocalDateTime());
        return response;
    }
}
