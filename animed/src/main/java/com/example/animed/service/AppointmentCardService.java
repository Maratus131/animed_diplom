package com.example.animed.service;

import com.example.animed.dto.AppointmentCardDtoResponse;
import com.example.animed.entity.Appointment;
import com.example.animed.entity.AppointmentCard;
import com.example.animed.exception.AppointmentCardNotFoundException;
import com.example.animed.repository.AppointmentCardRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppointmentCardService {

    private final AppointmentCardRepository appointmentCardRepository;
    private final AppointmentService appointmentService;

    @Transactional
    public AppointmentCardDtoResponse createCard(UUID appointmentId) {
        Appointment appointment = appointmentService.getAppointmentEntityById(appointmentId);
        AppointmentCard card = appointmentCardRepository.findByAppointmentId(appointmentId)
                .orElseGet(() -> {
                    AppointmentCard appointmentCard = new AppointmentCard();
                    appointmentCard.setAppointment(appointment);
                    return appointmentCardRepository.save(appointmentCard);
                });

        return mapToDto(card);
    }

    public AppointmentCardDtoResponse getCardByAppointmentId(UUID appointmentId) {
        AppointmentCard card = appointmentCardRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new AppointmentCardNotFoundException(appointmentId));
        return mapToDto(card);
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
        response.setAppointmentDatetime(new Timestamp(appointment.getDatetime().getTime()).toLocalDateTime());
        response.setAppointmentType(appointment.getType());
        response.setAppointmentStatus(appointment.getStatus().getStatusName());
        response.setAppointmentNotes(appointment.getNotes());

        return response;
    }
}
