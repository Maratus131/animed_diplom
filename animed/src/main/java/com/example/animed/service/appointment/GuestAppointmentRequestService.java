package com.example.animed.service.appointment;

import com.example.animed.dto.appointment.CreateGuestAppointmentRequestDto;
import com.example.animed.dto.appointment.GuestAppointmentRequestDtoResponse;
import com.example.animed.dto.appointment.ProcessGuestAppointmentRequestDto;
import com.example.animed.entity.appointment.GuestAppointmentRequest;
import com.example.animed.entity.appointment.GuestAppointmentRequestStatus;
import com.example.animed.exception.appointment.GuestAppointmentRequestNotFoundException;
import com.example.animed.repository.appointment.GuestAppointmentRequestRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GuestAppointmentRequestService {
    private final GuestAppointmentRequestRepository guestAppointmentRequestRepository;

    @Transactional
    public GuestAppointmentRequestDtoResponse createRequest(CreateGuestAppointmentRequestDto request) {
        GuestAppointmentRequest entity = new GuestAppointmentRequest();
        entity.setFullName(request.fullName().trim());
        entity.setPhoneNumber(request.phoneNumber().trim());
        entity.setChatSummary(normalizeText(request.chatSummary()));
        entity.setStatus(GuestAppointmentRequestStatus.NEW);

        GuestAppointmentRequest saved = guestAppointmentRequestRepository.saveAndFlush(entity);
        return mapToDto(saved);
    }

    public List<GuestAppointmentRequestDtoResponse> getAllRequests() {
        return guestAppointmentRequestRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional
    public GuestAppointmentRequestDtoResponse processRequest(UUID requestId, ProcessGuestAppointmentRequestDto request) {
        GuestAppointmentRequest entity = guestAppointmentRequestRepository.findById(requestId)
                .orElseThrow(() -> new GuestAppointmentRequestNotFoundException(requestId));

        entity.setStatus(GuestAppointmentRequestStatus.PROCESSED);
        entity.setAdminComment(normalizeComment(request.adminComment()));

        GuestAppointmentRequest saved = guestAppointmentRequestRepository.save(entity);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteRequest(UUID requestId) {
        if (!guestAppointmentRequestRepository.existsById(requestId)) {
            throw new GuestAppointmentRequestNotFoundException(requestId);
        }

        guestAppointmentRequestRepository.deleteById(requestId);
    }

    private GuestAppointmentRequestDtoResponse mapToDto(GuestAppointmentRequest request) {
        return new GuestAppointmentRequestDtoResponse(
                request.getId(),
                request.getFullName(),
                request.getPhoneNumber(),
                request.getChatSummary(),
                request.getAdminComment(),
                request.getStatus().name(),
                new Timestamp(request.getCreatedAt().getTime()).toLocalDateTime()
        );
    }

    private String normalizeComment(String adminComment) {
        return normalizeText(adminComment);
    }

    private String normalizeText(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}
