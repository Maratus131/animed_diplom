package com.example.animed.controller.doctor;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.doctor.DoctorSlotDtoResponse;
import com.example.animed.service.doctor.DoctorSlotService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/slots")
@RequiredArgsConstructor
@ApiAccess(type = ApiAccessType.ROLES, roles = {"ADMIN", "DOCTOR", "CLIENT"})
public class DoctorSlotController {

    private final DoctorSlotService doctorSlotService;

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<DoctorSlotDtoResponse>> getSlotsByDoctorAndDate(
            @PathVariable UUID doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(doctorSlotService.getSlotsByDoctorAndDate(doctorId, date));
    }

    @GetMapping("/doctor/{doctorId}/available-dates")
    public ResponseEntity<List<LocalDate>> getAvailableSlotDatesByDoctorAndRange(
            @PathVariable UUID doctorId,
            @RequestParam("date_from") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam("date_to") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo) {
        return ResponseEntity.ok(doctorSlotService.getAvailableSlotDatesByDoctorAndRange(doctorId, dateFrom, dateTo));
    }
}
