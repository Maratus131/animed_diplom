package com.example.animed.controller;

import com.example.animed.dto.DoctorCreateRequest;
import com.example.animed.dto.DoctorDtoResponse;
import com.example.animed.dto.DoctorScheduleDtoResponse;
import com.example.animed.dto.DoctorScheduleRequest;
import com.example.animed.dto.DoctorUpdateRequest;
import com.example.animed.service.DoctorScheduleService;
import com.example.animed.service.DoctorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;
    private final DoctorScheduleService doctorScheduleService;

    @PostMapping
    public ResponseEntity<DoctorDtoResponse> createDoctor(@Valid @RequestBody DoctorCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.createDoctor(request));
    }

    @GetMapping
    public ResponseEntity<List<DoctorDtoResponse>> getAllDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @GetMapping("/{doctorId}")
    public ResponseEntity<DoctorDtoResponse> getDoctorById(@PathVariable UUID doctorId) {
        return ResponseEntity.ok(doctorService.getDoctorById(doctorId));
    }

    @PutMapping("/{doctorId}")
    public ResponseEntity<DoctorDtoResponse> updateDoctor(
            @PathVariable UUID doctorId,
            @Valid @RequestBody DoctorUpdateRequest request) {
        return ResponseEntity.ok(doctorService.updateDoctor(doctorId, request));
    }

    @DeleteMapping("/{doctorId}")
    public ResponseEntity<Void> deleteDoctor(@PathVariable UUID doctorId) {
        doctorService.deleteDoctor(doctorId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{doctorId}/schedule")
    public ResponseEntity<List<DoctorScheduleDtoResponse>> getDoctorSchedule(@PathVariable UUID doctorId) {
        return ResponseEntity.ok(doctorScheduleService.getDoctorSchedules(doctorId));
    }

    @PutMapping("/{doctorId}/schedule")
    public ResponseEntity<DoctorScheduleDtoResponse> upsertDoctorSchedule(
            @PathVariable UUID doctorId,
            @Valid @RequestBody DoctorScheduleRequest request) {
        return ResponseEntity.ok(doctorScheduleService.upsertDoctorSchedule(doctorId, request));
    }
}
