package com.example.animed.dto.appointment;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateGuestAppointmentRequestDto {
    @NotBlank
    private String fullName;

    @NotBlank
    private String phoneNumber;
}
