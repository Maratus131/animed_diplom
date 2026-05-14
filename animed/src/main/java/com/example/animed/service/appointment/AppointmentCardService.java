package com.example.animed.service.appointment;

import com.example.animed.dto.appointment.AppointmentCardDtoResponse;
import com.example.animed.dto.appointment.UpdateAppointmentCardRequest;
import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentCard;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.exception.appointment.AppointmentCardNotFoundException;
import com.example.animed.exception.appointment.AppointmentNotFoundException;
import com.example.animed.repository.appointment.AppointmentCardRepository;
import com.example.animed.repository.appointment.AppointmentRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.util.Date;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppointmentCardService {

    private final AppointmentCardRepository appointmentCardRepository;
    private final AppointmentRepository appointmentRepository;

    @Transactional
    public AppointmentCardDtoResponse createCard(UUID appointmentId) {
        getOrCreateCard(appointmentId);
        return getCardByAppointmentId(appointmentId);
    }

    public AppointmentCardDtoResponse getCardByAppointmentId(UUID appointmentId) {
        AppointmentCard card = appointmentCardRepository.findDetailedByAppointmentId(appointmentId)
                .orElseThrow(() -> new AppointmentCardNotFoundException(appointmentId));
        return mapToDto(card);
    }

    @Transactional
    public AppointmentCardDtoResponse updateCard(UUID appointmentId, UpdateAppointmentCardRequest request) {
        AppointmentCard card = getOrCreateCard(appointmentId);
        if (card.getAppointment().getStatus() == AppointmentStatus.COMPLETED
                || card.getAppointment().getStatus() == AppointmentStatus.NO_SHOW
                || card.getAppointment().getStatus() == AppointmentStatus.CANCELLED) {
            throw new IllegalArgumentException("Finished appointment card cannot be edited");
        }
        card.setComplaints(trimToNull(request.complaints()));
        card.setInspectionResult(trimToNull(request.inspectionResult()));
        card.setDiagnosis(trimToNull(request.diagnosis()));
        card.setRecommendations(trimToNull(request.recommendations()));
        card.setTreatment(trimToNull(request.treatment()));
        card.setDoctorNotes(trimToNull(request.doctorNotes()));
        card.setVaccineName(trimToNull(request.vaccineName()));
        appointmentCardRepository.save(card);
        return getCardByAppointmentId(appointmentId);
    }

    private AppointmentCard getOrCreateCard(UUID appointmentId) {
        Appointment appointment = appointmentRepository.findDetailedById(appointmentId)
                .orElseThrow(() -> new AppointmentNotFoundException(appointmentId));

        return appointmentCardRepository.findByAppointmentId(appointmentId)
                .orElseGet(() -> {
                    AppointmentCard appointmentCard = new AppointmentCard();
                    appointmentCard.setAppointment(appointment);
                    return appointmentCardRepository.save(appointmentCard);
                });
    }

    private AppointmentCardDtoResponse mapToDto(AppointmentCard card) {
        Appointment appointment = card.getAppointment();

        return new AppointmentCardDtoResponse(
                card.getId(),
                appointment.getId(),
                card.getCreatedAt(),
                card.getUpdatedAt(),
                appointment.getDoctor().getDoctorId(),
                appointment.getDoctor().getFirstName(),
                appointment.getDoctor().getLastName(),
                appointment.getDoctor().getSpecialization() == null ? null : appointment.getDoctor().getSpecialization().getName(),
                appointment.getClient().getClientId(),
                appointment.getClient().getFirstName(),
                appointment.getClient().getLastName(),
                appointment.getClient().getPhoneNumber(),
                appointment.getPet().getPetId(),
                appointment.getPet().getName(),
                appointment.getPet().getGender(),
                appointment.getPet().getWeight(),
                appointment.getPet().isSterilized(),
                appointment.getPet().getBreed().getBreedId(),
                appointment.getPet().getBreed().getName(),
                appointment.getPet().getBreed().getSpecies().getSpeciesId(),
                toLocalDateTime(appointment),
                appointment.getStatus().name(),
                appointment.getVisitReason(),
                appointment.getService() == null ? null : appointment.getService().getName(),
                card.getBotSummary(),
                card.getComplaints(),
                card.getInspectionResult(),
                card.getDiagnosis(),
                card.getRecommendations(),
                card.getTreatment(),
                card.getDoctorNotes(),
                card.getVaccineName()
        );
    }

    private java.time.LocalDateTime toLocalDateTime(Appointment appointment) {
        Date datetime = appointment.getDatetime();
        if (datetime == null) {
            throw new IllegalStateException("Appointment datetime is not set");
        }
        return new Timestamp(datetime.getTime()).toLocalDateTime();
    }

    private String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
