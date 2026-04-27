package com.example.animed.service;

import com.example.animed.dto.AppointmentDtoResponse;
import com.example.animed.dto.CreateAppointmentDtoRequest;
import com.example.animed.entity.Appointment;
import com.example.animed.entity.AppointmentStatus;
import com.example.animed.entity.Client;
import com.example.animed.entity.Doctor;
import com.example.animed.entity.DoctorSlot;
import com.example.animed.entity.Pet;
import com.example.animed.entity.ServiceCatalog;
import com.example.animed.entity.User;
import com.example.animed.exception.AppointmentNotFoundException;
import com.example.animed.exception.ClientNotFoundException;
import com.example.animed.exception.DoctorNotFoundException;
import com.example.animed.exception.PetNotFoundException;
import com.example.animed.exception.PetOwnershipMismatchException;
import com.example.animed.repository.AppointmentRepository;
import com.example.animed.repository.ClientRepository;
import com.example.animed.repository.DoctorRepository;
import com.example.animed.repository.PetRepository;
import com.example.animed.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.GrantedAuthority;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final ClientRepository clientRepository;
    private final PetRepository petRepository;
    private final DoctorSlotService doctorSlotService;
    private final AppointmentCardService appointmentCardService;
    private final UserRepository userRepository;
    private final ServiceCatalogService serviceCatalogService;

    @Transactional
    public AppointmentDtoResponse createAppointment(CreateAppointmentDtoRequest request) {
        Client client = clientRepository.findById(request.getClientId())
                .orElseThrow(() -> new ClientNotFoundException(request.getClientId()));
        Pet pet = petRepository.findById(request.getPetId())
                .orElseThrow(() -> new PetNotFoundException(request.getPetId()));
        ServiceCatalog service = serviceCatalogService.getServiceEntityById(request.getServiceId());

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

        boolean doctorProvidesService = doctor.getServices().stream()
                .anyMatch(doctorService -> doctorService.getId().equals(service.getId()));
        if (!doctorProvidesService) {
            throw new IllegalArgumentException("Selected doctor does not provide selected service");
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
        appointment.setService(service);
        appointment.setDatetime(Timestamp.valueOf(slot != null
                ? slot.getDate().atTime(slot.getStartTime())
                : request.getDatetime()));
        appointment.setVisitReason(request.getVisitReason().trim());
        appointment.setStatus(AppointmentStatus.NEW);
        appointment.setSlot(slot);

        Appointment saved = appointmentRepository.saveAndFlush(appointment);
        if (slot != null) {
            doctorSlotService.markAsBooked(slot);
        }
        appointmentCardService.createCardForAppointment(saved, request.getBotSummary());

        return mapToAppointmentDtoResponse(saved);
    }

    public AppointmentDtoResponse getAppointmentById(UUID appointmentId) {
        return mapToAppointmentDtoResponse(getAppointmentEntityById(appointmentId));
    }

    public AppointmentDtoResponse getAppointmentById(UUID appointmentId, String login, Iterable<? extends GrantedAuthority> authorities) {
        Appointment appointment = getAppointmentEntityById(appointmentId);
        assertCanAccessAppointment(appointment, login, authorities);
        return mapToAppointmentDtoResponse(appointment);
    }

    public List<AppointmentDtoResponse> getAppointmentsByClientId(UUID clientId, String login, Iterable<? extends GrantedAuthority> authorities) {
        assertCanAccessClient(clientId, login, authorities);
        return appointmentRepository.findAllByClientClientId(clientId).stream()
                .map(this::mapToAppointmentDtoResponse)
                .toList();
    }

    public List<AppointmentDtoResponse> getAppointmentsByDoctorId(UUID doctorId, String login, Iterable<? extends GrantedAuthority> authorities) {
        assertCanAccessDoctor(doctorId, login, authorities);
        return appointmentRepository.findAllByDoctorDoctorId(doctorId).stream()
                .map(this::mapToAppointmentDtoResponse)
                .toList();
    }

    @Transactional
    public AppointmentDtoResponse cancelAppointment(UUID appointmentId, String login, boolean isAdmin) {
        Appointment appointment = getAppointmentEntityById(appointmentId);

        if (!isAdmin) {
            User user = userRepository.findByLogin(login)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            if (user.getClient() == null) {
                throw new IllegalArgumentException("Only client can cancel appointment");
            }

            UUID currentClientId = user.getClient().getClientId();
            UUID appointmentClientId = appointment.getClient().getClientId();
            if (!currentClientId.equals(appointmentClientId)) {
                throw new IllegalArgumentException("Appointment does not belong to current client");
            }
        }

        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            return mapToAppointmentDtoResponse(appointment);
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new IllegalArgumentException("Completed appointment cannot be cancelled");
        }

        LocalDateTime appointmentDateTime = toLocalDateTime(appointment);
        if (appointmentDateTime.isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Past appointment cannot be cancelled");
        }

        DoctorSlot slot = appointment.getSlot();
        appointment.setStatus(AppointmentStatus.CANCELLED);

        if (slot != null) {
            appointment.setSlot(null);
        }

        Appointment saved = appointmentRepository.saveAndFlush(appointment);

        if (slot != null) {
            doctorSlotService.markAsAvailable(slot);
        }

        return mapToAppointmentDtoResponse(saved);
    }

    public Appointment getAppointmentEntityById(UUID appointmentId) {
        return appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new AppointmentNotFoundException(appointmentId));
    }

    private void assertCanAccessClient(UUID clientId, String login, Iterable<? extends GrantedAuthority> authorities) {
        if (hasRole(authorities, "ROLE_ADMIN")) {
            return;
        }
        if (!hasRole(authorities, "ROLE_CLIENT")) {
            throw new AccessDeniedException("Access denied");
        }

        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (user.getClient() == null) {
            throw new AccessDeniedException("Access denied");
        }
        if (!user.getClient().getClientId().equals(clientId)) {
            throw new AccessDeniedException("Access denied");
        }
    }

    private void assertCanAccessDoctor(UUID doctorId, String login, Iterable<? extends GrantedAuthority> authorities) {
        if (hasRole(authorities, "ROLE_ADMIN")) {
            return;
        }
        if (!hasRole(authorities, "ROLE_DOCTOR")) {
            throw new AccessDeniedException("Access denied");
        }

        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (user.getDoctor() == null) {
            throw new AccessDeniedException("Access denied");
        }
        if (!user.getDoctor().getDoctorId().equals(doctorId)) {
            throw new AccessDeniedException("Access denied");
        }
    }

    private void assertCanAccessAppointment(Appointment appointment, String login, Iterable<? extends GrantedAuthority> authorities) {
        if (hasRole(authorities, "ROLE_ADMIN")) {
            return;
        }

        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (hasRole(authorities, "ROLE_CLIENT")) {
            if (user.getClient() == null) {
                throw new AccessDeniedException("Access denied");
            }
            UUID currentClientId = user.getClient().getClientId();
            UUID appointmentClientId = appointment.getClient().getClientId();
            if (!currentClientId.equals(appointmentClientId)) {
                throw new AccessDeniedException("Access denied");
            }
            return;
        }

        if (hasRole(authorities, "ROLE_DOCTOR")) {
            if (user.getDoctor() == null) {
                throw new AccessDeniedException("Access denied");
            }
            UUID currentDoctorId = user.getDoctor().getDoctorId();
            UUID appointmentDoctorId = appointment.getDoctor().getDoctorId();
            if (!currentDoctorId.equals(appointmentDoctorId)) {
                throw new AccessDeniedException("Access denied");
            }
            return;
        }

        throw new AccessDeniedException("Access denied");
    }

    private boolean hasRole(Iterable<? extends GrantedAuthority> authorities, String role) {
        if (authorities == null) {
            return false;
        }
        for (GrantedAuthority authority : authorities) {
            if (authority != null && role.equals(authority.getAuthority())) {
                return true;
            }
        }
        return false;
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
        if (appointment.getService() != null) {
            response.setServiceId(appointment.getService().getId());
            response.setServiceName(appointment.getService().getName());
            response.setServicePrice(appointment.getService().getPrice());
        }
        response.setDatetime(toLocalDateTime(appointment));
        response.setVisitReason(appointment.getVisitReason());
        response.setStatus(appointment.getStatus().name());
        response.setCreatedAt(new Timestamp(appointment.getCreatedAt().getTime()).toLocalDateTime());
        return response;
    }

    private LocalDateTime toLocalDateTime(Appointment appointment) {
        return new Timestamp(appointment.getDatetime().getTime()).toLocalDateTime();
    }
}
