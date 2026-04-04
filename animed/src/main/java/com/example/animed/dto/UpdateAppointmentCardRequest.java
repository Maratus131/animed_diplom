package com.example.animed.dto;

import lombok.Data;

@Data
public class UpdateAppointmentCardRequest {
    private String botSummary;
    private String complaints;
    private String inspectionResult;
    private String diagnosis;
    private String recommendations;
    private String treatment;
    private String doctorNotes;
}
