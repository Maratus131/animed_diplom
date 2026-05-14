package com.example.animed.service.appointment;

import com.example.animed.dto.appointment.AppointmentDtoResponse;
import com.example.animed.dto.appointment.CreateAppointmentDtoRequest;
import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentCard;
import com.example.animed.entity.appointment.AppointmentKind;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.entity.appointment.ManualAppointment;
import com.example.animed.entity.appointment.PlannedAppointment;
import com.example.animed.entity.client.Client;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.doctor.DoctorSlot;
import com.example.animed.entity.pet.Pet;
import com.example.animed.entity.service.ServiceCatalog;
import com.example.animed.entity.user.User;
import com.example.animed.exception.appointment.AppointmentNotFoundException;
import com.example.animed.exception.client.ClientNotFoundException;
import com.example.animed.exception.doctor.DoctorNotFoundException;
import com.example.animed.exception.pet.PetNotFoundException;
import com.example.animed.exception.pet.PetOwnershipMismatchException;
import com.example.animed.repository.appointment.AppointmentCardRepository;
import com.example.animed.repository.appointment.AppointmentRepository;
import com.example.animed.repository.client.ClientRepository;
import com.example.animed.repository.doctor.DoctorRepository;
import com.example.animed.repository.pet.PetRepository;
import com.example.animed.repository.user.UserRepository;
import com.example.animed.service.doctor.DoctorSlotService;
import com.example.animed.service.service.ServiceCatalogService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.Date;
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
    private final AppointmentCardRepository appointmentCardRepository;
    private final UserRepository userRepository;
    private final ServiceCatalogService serviceCatalogService;

    @Transactional
    public AppointmentDtoResponse createAppointment(CreateAppointmentDtoRequest request, boolean allowPastDatetime) {
        Client client = clientRepository.findById(request.clientId())
                .orElseThrow(() -> new ClientNotFoundException(request.clientId()));
        Pet pet = petRepository.findById(request.petId())
                .orElseThrow(() -> new PetNotFoundException(request.petId()));
        ServiceCatalog service = serviceCatalogService.getServiceEntityById(request.serviceId());

        Doctor doctor;
        DoctorSlot slot = null;

        if (request.slotId() != null) {
            if (request.datetime() != null) {
                throw new IllegalArgumentException("Appointment datetime must not be provided when slot id is selected");
            }
            slot = doctorSlotService.getAvailableSlot(request.slotId());
            doctor = slot.getDoctor();
            if (request.doctorId() != null && !doctor.getDoctorId().equals(request.doctorId())) {
                throw new IllegalArgumentException("Selected slot does not belong to selected doctor");
            }
        } else {
            if (request.doctorId() == null) {
                throw new IllegalArgumentException("Doctor id is required when slot id is not provided");
            }
            doctor = doctorRepository.findById(request.doctorId())
                    .orElseThrow(() -> new DoctorNotFoundException(request.doctorId()));
        }

        boolean doctorProvidesService = doctor.getServices().stream()
                .anyMatch(doctorService -> doctorService.getId().equals(service.getId()));
        if (!doctorProvidesService) {
            throw new IllegalArgumentException("Selected doctor does not provide selected service");
        }

        if (!pet.getClient().getClientId().equals(client.getClientId())) {
            throw new PetOwnershipMismatchException();
        }

        LocalDateTime appointmentDateTime;
        if (slot == null) {
            if (request.datetime() == null) {
                throw new IllegalArgumentException("Appointment datetime is required when slot id is not provided");
            }

            if (!allowPastDatetime && request.datetime().isBefore(LocalDateTime.now())) {
                throw new IllegalArgumentException("Appointment datetime must be in the future");
            }

            appointmentDateTime = request.datetime();
        } else {
            appointmentDateTime = slot.getDate().atTime(slot.getStartTime());
        }

        if (service.getDurationMinutes() == null || service.getDurationMinutes() <= 0) {
            throw new IllegalArgumentException("Service must have valid duration in minutes");
        }

        Appointment appointment = new Appointment();
        appointment.setPet(pet);
        appointment.setService(service);
        appointment.setVisitReason(request.visitReason().trim());
        appointment.setStatus(AppointmentStatus.NEW);

        if (slot != null) {
            appointment.setKind(AppointmentKind.PLANNED);
            PlannedAppointment plannedAppointment = new PlannedAppointment();
            plannedAppointment.setAppointment(appointment);
            plannedAppointment.setSlot(slot);
            appointment.setPlannedAppointment(plannedAppointment);
        } else {
            appointment.setKind(AppointmentKind.MANUAL);
            ManualAppointment manualAppointment = new ManualAppointment();
            manualAppointment.setAppointment(appointment);
            manualAppointment.setDoctor(doctor);
            manualAppointment.setDatetime(Timestamp.valueOf(appointmentDateTime));
            appointment.setManualAppointment(manualAppointment);
        }

        if (slot == null && allowPastDatetime && !appointmentDateTime.isAfter(LocalDateTime.now())) {
            appointment.setStatus(AppointmentStatus.COMPLETED);
        }

        Appointment saved = appointmentRepository.saveAndFlush(appointment);

        if (slot != null) {
            List<DoctorSlot> reservedSlots = doctorSlotService.reserveSlots(
                    slot.getId(),
                    service.getDurationMinutes()
            );
            saved.getPlannedAppointment().setSlot(reservedSlots.get(0));
            saved = appointmentRepository.saveAndFlush(saved);
        }

        saveBotSummary(saved, request.botSummary());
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
        Integer durationMinutes = appointment.getService() != null ? appointment.getService().getDurationMinutes() : null;
        appointment.setStatus(AppointmentStatus.CANCELLED);

        Appointment saved = appointmentRepository.saveAndFlush(appointment);

        if (slot != null) {
            int duration = durationMinutes == null ? 0 : durationMinutes;
            if (duration > 0) {
                doctorSlotService.releaseSlots(slot.getId(), duration);
            } else {
                doctorSlotService.markAsAvailable(slot);
            }
        }

        return mapToAppointmentDtoResponse(saved);
    }

    public Appointment getAppointmentEntityById(UUID appointmentId) {
        return appointmentRepository.findDetailedById(appointmentId)
                .orElseThrow(() -> new AppointmentNotFoundException(appointmentId));
    }

    @Transactional
    public AppointmentDtoResponse completeAppointment(UUID appointmentId, String login, boolean isAdmin) {
        Appointment appointment = getAppointmentEntityById(appointmentId);
        assertCanManageAppointmentAsDoctorOrAdmin(appointment, login, isAdmin);

        if (appointment.getStatus() == AppointmentStatus.CANCELLED || appointment.getStatus() == AppointmentStatus.NO_SHOW) {
            throw new IllegalArgumentException("Cancelled or no-show appointment cannot be completed");
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            return mapToAppointmentDtoResponse(appointment);
        }

        var card = appointmentCardRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment card is required to complete appointment"));

        var missingFields = new java.util.ArrayList<String>();
        if (!hasText(card.getInspectionResult())) missingFields.add("inspection_result");
        if (!hasText(card.getRecommendations())) missingFields.add("recommendations");
        if (!hasText(card.getDoctorNotes())) missingFields.add("doctor_notes");
        if (isVaccinationService(appointment)) {
            if (!hasText(card.getVaccineName())) missingFields.add("vaccine_name");
        } else {
            if (!hasText(card.getComplaints())) missingFields.add("complaints");
            if (!hasText(card.getDiagnosis())) missingFields.add("diagnosis");
            if (!hasText(card.getTreatment())) missingFields.add("treatment");
        }

        if (!missingFields.isEmpty()) {
            throw new IllegalArgumentException("Appointment card is incomplete: " + String.join(", ", missingFields));
        }

        appointment.setStatus(AppointmentStatus.COMPLETED);
        Appointment saved = appointmentRepository.saveAndFlush(appointment);
        return mapToAppointmentDtoResponse(saved);
    }

    @Transactional
    public AppointmentDtoResponse markAppointmentNoShow(UUID appointmentId, String login, boolean isAdmin) {
        Appointment appointment = getAppointmentEntityById(appointmentId);
        assertCanManageAppointmentAsDoctorOrAdmin(appointment, login, isAdmin);

        if (appointment.getStatus() == AppointmentStatus.CANCELLED || appointment.getStatus() == AppointmentStatus.NO_SHOW) {
            return mapToAppointmentDtoResponse(appointment);
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new IllegalArgumentException("Completed appointment cannot be cancelled");
        }

        LocalDateTime appointmentDateTime = toLocalDateTime(appointment);
        if (appointmentDateTime.isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException("Appointment cannot be marked as no-show before it happens");
        }

        appointment.setStatus(AppointmentStatus.NO_SHOW);
        Appointment saved = appointmentRepository.saveAndFlush(appointment);
        return mapToAppointmentDtoResponse(saved);
    }

    private void assertCanManageAppointmentAsDoctorOrAdmin(Appointment appointment, String login, boolean isAdmin) {
        if (isAdmin) {
            return;
        }

        if (!hasText(login)) {
            throw new AccessDeniedException("Access denied");
        }

        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (user.getDoctor() == null) {
            throw new AccessDeniedException("Access denied");
        }

        UUID currentDoctorId = user.getDoctor().getDoctorId();
        UUID appointmentDoctorId = appointment.getDoctor().getDoctorId();
        if (!currentDoctorId.equals(appointmentDoctorId)) {
            throw new AccessDeniedException("Access denied");
        }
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

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private boolean isVaccinationService(Appointment appointment) {
        if (appointment == null || appointment.getService() == null || !hasText(appointment.getService().getName())) {
            return false;
        }

        String serviceName = appointment.getService().getName().trim().toLowerCase();
        return serviceName.contains("РІР°РєС†РёРЅ") || serviceName.contains("РїСЂРёРІРёРІ");
    }

    private AppointmentDtoResponse mapToAppointmentDtoResponse(Appointment appointment) {
        Long serviceId = null;
        String serviceName = null;
        java.math.BigDecimal servicePrice = null;
        int durationMinutes = 0;

        if (appointment.getService() != null) {
            serviceId = appointment.getService().getId();
            serviceName = appointment.getService().getName();
            servicePrice = appointment.getService().getPrice();
            if (appointment.getService().getDurationMinutes() != null) {
                durationMinutes = appointment.getService().getDurationMinutes();
            }
        }

        return new AppointmentDtoResponse(
                appointment.getId(),
                appointment.getDoctor().getDoctorId(),
                appointment.getDoctor().getFirstName(),
                appointment.getDoctor().getLastName(),
                appointment.getClient().getClientId(),
                appointment.getPet().getPetId(),
                appointment.getPet().getName(),
                serviceId,
                serviceName,
                servicePrice,
                toLocalDateTime(appointment),
                appointment.getVisitReason(),
                appointment.getStatus().name(),
                new Timestamp(appointment.getCreatedAt().getTime()).toLocalDateTime(),
                durationMinutes,
                appointment.getSlot() == null
        );
    }

    private void saveBotSummary(Appointment appointment, String botSummary) {
        String normalizedSummary = trimToNull(botSummary);
        if (normalizedSummary == null) {
            return;
        }

        AppointmentCard appointmentCard = appointmentCardRepository.findByAppointmentId(appointment.getId())
                .orElseGet(() -> {
                    AppointmentCard card = new AppointmentCard();
                    card.setAppointment(appointment);
                    return card;
                });

        appointmentCard.setBotSummary(normalizedSummary);
        appointmentCardRepository.save(appointmentCard);
    }

    private String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private LocalDateTime toLocalDateTime(Appointment appointment) {
        Date datetime = appointment.getDatetime();
        if (datetime == null) {
            throw new IllegalStateException("Appointment datetime is not set");
        }
        return new Timestamp(datetime.getTime()).toLocalDateTime();
    }
}
