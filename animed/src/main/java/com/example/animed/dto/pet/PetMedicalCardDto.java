package com.example.animed.dto.pet;

import java.util.List;
import java.util.UUID;

public record PetMedicalCardDto(
        UUID petId,
        List<PetMedicalCardVisitDto> visits,
        List<PetVaccinationDto> vaccinations,
        List<PetAppointmentHistoryItemDto> history
) {
}

