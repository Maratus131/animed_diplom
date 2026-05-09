package com.example.animed.service.appointment;

import com.example.animed.dto.appointment.AppointmentCardDtoResponse;
import com.example.animed.dto.appointment.UpdateAppointmentCardRequest;
import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentCard;
import com.example.animed.exception.appointment.AppointmentCardNotFoundException;
import com.example.animed.exception.appointment.AppointmentNotFoundException;
import com.example.animed.repository.appointment.AppointmentCardRepository;
import com.example.animed.repository.appointment.AppointmentRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppointmentCardService {

    private final AppointmentCardRepository appointmentCardRepository;
    private final AppointmentRepository appointmentRepository;

    @Transactional
    public AppointmentCardDtoResponse createCard(UUID appointmentId) {
        return mapToDto(getOrCreateCard(appointmentId));
    }

    public AppointmentCardDtoResponse getCardByAppointmentId(UUID appointmentId) {
        AppointmentCard card = appointmentCardRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new AppointmentCardNotFoundException(appointmentId));
        return mapToDto(card);
    }

    @Transactional
    public AppointmentCardDtoResponse updateCard(UUID appointmentId, UpdateAppointmentCardRequest request) {
        AppointmentCard card = getOrCreateCard(appointmentId);
        card.setComplaints(trimToNull(request.getComplaints()));
        card.setInspectionResult(trimToNull(request.getInspectionResult()));
        card.setDiagnosis(trimToNull(request.getDiagnosis()));
        card.setRecommendations(trimToNull(request.getRecommendations()));
        card.setTreatment(trimToNull(request.getTreatment()));
        card.setDoctorNotes(trimToNull(request.getDoctorNotes()));
        return mapToDto(appointmentCardRepository.save(card));
    }

    private AppointmentCard getOrCreateCard(UUID appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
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

        AppointmentCardDtoResponse response = new AppointmentCardDtoResponse();
        response.setCardId(card.getId());
        response.setAppointmentId(appointment.getId());
        response.setCreatedAt(card.getCreatedAt());
        response.setUpdatedAt(card.getUpdatedAt());

        response.setDoctorId(appointment.getDoctor().getDoctorId());
        response.setDoctorFirstName(appointment.getDoctor().getFirstName());
        response.setDoctorLastName(appointment.getDoctor().getLastName());
        response.setSpecialization(appointment.getDoctor().getSpecialization().getName());

        response.setClientId(appointment.getClient().getClientId());
        response.setClientFirstName(appointment.getClient().getFirstName());
        response.setClientLastName(appointment.getClient().getLastName());
        response.setClientPhoneNumber(appointment.getClient().getPhoneNumber());

        response.setPetId(appointment.getPet().getPetId());
        response.setPetName(appointment.getPet().getName());
        response.setPetGender(appointment.getPet().getGender());
        response.setPetWeight(appointment.getPet().getWeight());
        response.setSterilized(appointment.getPet().isSterilized());
        response.setBreedId(appointment.getPet().getBreed().getBreedId());
        response.setBreedName(appointment.getPet().getBreed().getName());
        response.setSpeciesId(appointment.getPet().getBreed().getSpecies().getSpeciesId());
        response.setAppointmentDatetime(new Timestamp(appointment.getDatetime().getTime()).toLocalDateTime());
        response.setAppointmentStatus(appointment.getStatus().name());
        response.setAppointmentVisitReason(appointment.getVisitReason());

        response.setBotSummary(appointment.getBotSummary());
        response.setComplaints(card.getComplaints());
        response.setInspectionResult(card.getInspectionResult());
        response.setDiagnosis(card.getDiagnosis());
        response.setRecommendations(card.getRecommendations());
        response.setTreatment(card.getTreatment());
        response.setDoctorNotes(card.getDoctorNotes());

        return response;
    }

    private String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
