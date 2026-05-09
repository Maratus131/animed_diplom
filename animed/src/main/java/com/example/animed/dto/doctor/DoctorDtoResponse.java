package com.example.animed.dto.doctor;

import lombok.Data;

import java.util.UUID;

@Data
public class DoctorDtoResponse {
    private UUID doctorId;
    private String firstName;
    private String lastName;
    private UUID userId;
    private Integer specializationId;
    private String specializationName;
    private String avatar;
}
