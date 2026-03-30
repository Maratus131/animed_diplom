package com.example.animed.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class CreateAppointmentDtoRequest {
    private UUID doctorId;

    @NotNull
    private UUID clientId;

    @NotNull
    private UUID petId;

    private LocalDateTime datetime;

    private UUID slotId;

    @NotBlank
    private String notes;

    @NotBlank
    private String type;
}
