package com.example.animed.dto.appointment;

import lombok.Data;

@Data
public class UpdateAppointmentCardRequest {
    private String complaints;
    private String inspectionResult;
    private String diagnosis;
    private String recommendations;
    private String treatment;
    private String doctorNotes;
}
