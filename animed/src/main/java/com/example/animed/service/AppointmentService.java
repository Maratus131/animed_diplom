package com.example.animed.service;

import com.example.animed.dto.AppointmentDtoResponse;
import com.example.animed.dto.CreateAppointmentDtoRequest;
import com.example.animed.entity.Appointment;
import com.example.animed.entity.Client;
import com.example.animed.entity.Doctor;
import com.example.animed.entity.DoctorSlot;
import com.example.animed.entity.Pet;
import com.example.animed.entity.Status;
import com.example.animed.exception.AppointmentNotFoundException;
import com.example.animed.exception.ClientNotFoundException;
import com.example.animed.exception.DoctorNotFoundException;
import com.example.animed.exception.PetNotFoundException;
import com.example.animed.exception.PetOwnershipMismatchException;
import com.example.animed.repository.AppointmentRepository;
import com.example.animed.repository.ClientRepository;
import com.example.animed.repository.DoctorRepository;
import com.example.animed.repository.PetRepository;
import com.example.animed.repository.StatusRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private static final String DEFAULT_STATUS = "NEW";

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final ClientRepository clientRepository;
    private final PetRepository petRepository;
    private final StatusRepository statusRepository;
    private final DoctorSlotService doctorSlotService;

    @Transactional
    public AppointmentDtoResponse createAppointment(CreateAppointmentDtoRequest request) {
        Client client = clientRepository.findById(request.getClientId())
                .orElseThrow(() -> new ClientNotFoundException(request.getClientId()));
        Pet pet = petRepository.findById(request.getPetId())
                .orElseThrow(() -> new PetNotFoundException(request.getPetId()));

        Doctor doctor;
        DoctorSlot slot = null;

        if (request.getSlotId() != null) {
            slot = doctorSlotService.getAvailableSlot(request.getSlotId());
            doctor = slot.getDoctor();
        } else {
            if (request.getDoctorId() == null) {
                throw new IllegalArgumentException("Doctor id is required when slot id is not provided");
            }
            doctor = doctorRepository.findById(request.getDoctorId())
                    .orElseThrow(() -> new DoctorNotFoundException(request.getDoctorId()));
        }

        if (!pet.getClient().getClientId().equals(client.getClientId())) {
            throw new PetOwnershipMismatchException();
        }
        if (request.getSlotId() == null && (request.getDatetime() == null || request.getDatetime().isBefore(LocalDateTime.now()))) {
            throw new IllegalArgumentException("Appointment datetime must be in the future");
        }

        Appointment appointment = new Appointment();
        appointment.setDoctor(doctor);
        appointment.setClient(client);
        appointment.setPet(pet);
        appointment.setDatetime(Timestamp.valueOf(slot != null
                ? slot.getDate().atTime(slot.getStartTime())
                : request.getDatetime()));
        appointment.setNotes(request.getNotes().trim());
        appointment.setType(request.getType().trim());
        appointment.setStatus(getOrCreateDefaultStatus());
        appointment.setSlot(slot);

        appointmentRepository.save(appointment);
        if (slot != null) {
            doctorSlotService.markAsBooked(slot);
        }

        return mapToAppointmentDtoResponse(appointment);
    }

    public AppointmentDtoResponse getAppointmentById(UUID appointmentId) {
        return mapToAppointmentDtoResponse(getAppointmentEntityById(appointmentId));
    }

    public List<AppointmentDtoResponse> getAppointmentsByClientId(UUID clientId) {
        return appointmentRepository.findAllByClientClientId(clientId).stream()
                .map(this::mapToAppointmentDtoResponse)
                .toList();
    }

    public List<AppointmentDtoResponse> getAppointmentsByDoctorId(UUID doctorId) {
        return appointmentRepository.findAllByDoctorDoctorId(doctorId).stream()
                .map(this::mapToAppointmentDtoResponse)
                .toList();
    }

    public Appointment getAppointmentEntityById(UUID appointmentId) {
        return appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new AppointmentNotFoundException(appointmentId));
    }

    private Status getOrCreateDefaultStatus() {
        return statusRepository.findByStatusName(DEFAULT_STATUS)
                .orElseGet(() -> {
                    Status status = new Status();
                    status.setStatusName(DEFAULT_STATUS);
                    return statusRepository.save(status);
                });
    }

    private AppointmentDtoResponse mapToAppointmentDtoResponse(Appointment appointment) {
        AppointmentDtoResponse response = new AppointmentDtoResponse();
        response.setId(appointment.getId());
        response.setDoctorId(appointment.getDoctor().getDoctorId());
        response.setDoctorFirstName(appointment.getDoctor().getFirstName());
        response.setDoctorLastName(appointment.getDoctor().getLastName());
        response.setClientId(appointment.getClient().getClientId());
        response.setPetId(appointment.getPet().getPetId());
        response.setPetName(appointment.getPet().getName());
        response.setDatetime(toLocalDateTime(appointment));
        response.setNotes(appointment.getNotes());
        response.setType(appointment.getType());
        response.setStatus(appointment.getStatus().getStatusName());
        return response;
    }

    private LocalDateTime toLocalDateTime(Appointment appointment) {
        return new Timestamp(appointment.getDatetime().getTime()).toLocalDateTime();
    }
}
