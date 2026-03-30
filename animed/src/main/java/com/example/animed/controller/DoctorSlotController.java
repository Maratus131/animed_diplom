package com.example.animed.controller;

import com.example.animed.dto.DoctorSlotDtoResponse;
import com.example.animed.service.DoctorSlotService;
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
public class DoctorSlotController {

    private final DoctorSlotService doctorSlotService;

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<DoctorSlotDtoResponse>> getSlotsByDoctorAndDate(
            @PathVariable UUID doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(doctorSlotService.getSlotsByDoctorAndDate(doctorId, date));
    }
}
