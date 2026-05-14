package com.example.animed.service.pet;

import com.example.animed.dto.pet.PetAppointmentHistoryItemDto;
import com.example.animed.dto.pet.PetMedicalCardDto;
import com.example.animed.dto.pet.PetMedicalCardVisitDto;
import com.example.animed.dto.pet.PetVaccinationDto;
import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentCard;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.entity.user.User;
import com.example.animed.exception.pet.PetNotFoundException;
import com.example.animed.repository.appointment.AppointmentCardRepository;
import com.example.animed.repository.appointment.AppointmentRepository;
import com.example.animed.repository.pet.PetRepository;
import com.example.animed.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PetMedicalCardService {

    private static final int VACCINATION_VALID_MONTHS = 12;
    private static final int VACCINATION_EXPIRING_SOON_DAYS = 30;
    private static final String DEFAULT_VACCINATION_NAME = "\u0412\u0430\u043a\u0446\u0438\u043d\u0430\u0446\u0438\u044f";
    private static final String VACCINATION_MATCH_PART = "\u0432\u0430\u043a\u0446\u0438\u043d";
    private static final String VACCINE_MATCH_PART = "\u043f\u0440\u0438\u0432\u0438\u0432";

    private final PetRepository petRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentCardRepository appointmentCardRepository;
    private final UserRepository userRepository;

    public PetMedicalCardDto getPetMedicalCard(UUID petId, String login, Iterable<? extends GrantedAuthority> authorities) {
        var pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));

        assertCanReadPet(petId, pet.getClient().getClientId(), login, authorities);

        List<AppointmentCard> completedCards = appointmentCardRepository.findAllByPetIdAndAppointmentStatus(
                petId,
                AppointmentStatus.COMPLETED
        ).stream()
                .sorted(Comparator.comparing((AppointmentCard card) -> toLocalDateTime(card.getAppointment())).reversed())
                .toList();

        List<PetMedicalCardVisitDto> visits = completedCards.stream()
                .map(this::mapVisit)
                .toList();

        List<PetVaccinationDto> vaccinations = completedCards.stream()
                .filter(this::isVaccinationCard)
                .map(this::mapVaccination)
                .toList();

        List<PetAppointmentHistoryItemDto> history = appointmentRepository.findAllByPetPetId(petId).stream()
                .sorted(Comparator.comparing(this::toLocalDateTime).reversed())
                .map(this::mapHistory)
                .toList();

        return new PetMedicalCardDto(petId, visits, vaccinations, history);
    }

    private PetMedicalCardVisitDto mapVisit(AppointmentCard card) {
        Appointment appointment = card.getAppointment();

        return new PetMedicalCardVisitDto(
                appointment.getId(),
                card.getId(),
                toLocalDateTime(appointment),
                getDoctorName(appointment),
                appointment.getService() == null ? null : appointment.getService().getName(),
                appointment.getDoctor().getSpecialization() == null ? null : appointment.getDoctor().getSpecialization().getName(),
                appointment.getVisitReason(),
                card.getComplaints(),
                card.getInspectionResult(),
                card.getDiagnosis(),
                card.getRecommendations(),
                card.getTreatment(),
                card.getDoctorNotes()
        );
    }

    private PetVaccinationDto mapVaccination(AppointmentCard card) {
        Appointment appointment = card.getAppointment();
        LocalDateTime vaccinationDate = toLocalDateTime(appointment);
        LocalDateTime validUntil = vaccinationDate.plusMonths(VACCINATION_VALID_MONTHS);

        return new PetVaccinationDto(
                appointment.getId(),
                hasText(card.getVaccineName())
                        ? card.getVaccineName()
                        : appointment.getService() == null ? DEFAULT_VACCINATION_NAME : appointment.getService().getName(),
                vaccinationDate,
                validUntil,
                resolveVaccinationStatus(validUntil),
                getDoctorName(appointment),
                hasText(card.getDoctorNotes()) ? card.getDoctorNotes() : card.getRecommendations()
        );
    }

    private PetAppointmentHistoryItemDto mapHistory(Appointment appointment) {
        return new PetAppointmentHistoryItemDto(
                appointment.getId(),
                toLocalDateTime(appointment),
                getDoctorName(appointment),
                appointment.getStatus().name(),
                appointment.getService() == null ? null : appointment.getService().getName()
        );
    }

    private String resolveVaccinationStatus(LocalDateTime validUntil) {
        LocalDateTime now = LocalDateTime.now();
        if (!validUntil.isAfter(now)) {
            return "EXPIRED";
        }
        if (!validUntil.isAfter(now.plusDays(VACCINATION_EXPIRING_SOON_DAYS))) {
            return "EXPIRING_SOON";
        }
        return "ACTIVE";
    }

    private boolean isVaccinationCard(AppointmentCard card) {
        Appointment appointment = card.getAppointment();
        if (appointment == null || appointment.getService() == null || !hasText(appointment.getService().getName())) {
            return false;
        }

        String serviceName = appointment.getService().getName().trim().toLowerCase();
        return serviceName.contains(VACCINATION_MATCH_PART) || serviceName.contains(VACCINE_MATCH_PART);
    }

    private String getDoctorName(Appointment appointment) {
        return (appointment.getDoctor().getLastName() + " " + appointment.getDoctor().getFirstName()).trim();
    }

    private LocalDateTime toLocalDateTime(Appointment appointment) {
        Date datetime = appointment.getDatetime();
        if (datetime == null) {
            throw new IllegalStateException("Appointment datetime is not set");
        }
        return new Timestamp(datetime.getTime()).toLocalDateTime();
    }

    private void assertCanReadPet(UUID petId, UUID clientId, String login, Iterable<? extends GrantedAuthority> authorities) {
        if (hasRole(authorities, "ROLE_ADMIN")) {
            return;
        }

        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (hasRole(authorities, "ROLE_DOCTOR")) {
            if (user.getDoctor() == null) {
                throw new AccessDeniedException("Access denied");
            }

            UUID doctorId = user.getDoctor().getDoctorId();
            boolean hasAppointmentWithPet = appointmentRepository.existsByDoctorDoctorIdAndPetPetId(doctorId, petId);
            if (!hasAppointmentWithPet) {
                throw new AccessDeniedException("Access denied");
            }
            return;
        }

        if (!hasRole(authorities, "ROLE_CLIENT")) {
            throw new AccessDeniedException("Access denied");
        }

        if (user.getClient() == null || !user.getClient().getClientId().equals(clientId)) {
            throw new AccessDeniedException("Access denied");
        }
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
}
