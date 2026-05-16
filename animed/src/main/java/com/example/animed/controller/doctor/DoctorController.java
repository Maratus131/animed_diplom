package com.example.animed.controller.doctor;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.doctor.DoctorDtoResponse;
import com.example.animed.dto.doctor.DoctorScheduleDtoResponse;
import com.example.animed.dto.doctor.DoctorScheduleOverrideDtoResponse;
import com.example.animed.dto.doctor.DoctorScheduleOverrideRequest;
import com.example.animed.dto.doctor.DoctorScheduleRequest;
import com.example.animed.service.doctor.DoctorScheduleOverrideService;
import com.example.animed.service.doctor.DoctorScheduleService;
import com.example.animed.service.doctor.DoctorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;
    private final DoctorScheduleService doctorScheduleService;
    private final DoctorScheduleOverrideService doctorScheduleOverrideService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<DoctorDtoResponse> createDoctor(
            @RequestParam("first_name") String firstName,
            @RequestParam("last_name") String lastName,
            @RequestParam("specialization_id") Integer specializationId,
            @RequestParam(value = "user_id", required = false) UUID userId,
            @RequestParam(value = "login", required = false) String login,
            @RequestParam(value = "password", required = false) String password,
            @RequestPart(required = false) MultipartFile avatar) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                doctorService.createDoctor(firstName, lastName, specializationId, userId, login, password, avatar)
        );
    }

    @GetMapping
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"ADMIN", "DOCTOR", "CLIENT"})
    public ResponseEntity<List<DoctorDtoResponse>> getAllDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @GetMapping("/{doctorId}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"ADMIN", "DOCTOR", "CLIENT"})
    public ResponseEntity<DoctorDtoResponse> getDoctorById(@PathVariable UUID doctorId) {
        return ResponseEntity.ok(doctorService.getDoctorById(doctorId));
    }

    @PutMapping(value = "/{doctorId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<DoctorDtoResponse> updateDoctor(
             @PathVariable UUID doctorId,
            @RequestParam("first_name") String firstName,
            @RequestParam("last_name") String lastName,
            @RequestParam("specialization_id") Integer specializationId,
            @RequestParam(value = "user_id", required = false) UUID userId,
            @RequestPart(required = false) MultipartFile avatar) {
        return ResponseEntity.ok(doctorService.updateDoctor(doctorId, firstName, lastName, specializationId, userId, avatar));
    }

    @DeleteMapping("/{doctorId}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<Void> deleteDoctor(@PathVariable UUID doctorId) {
        doctorService.deleteDoctor(doctorId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{doctorId}/schedule")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"ADMIN", "DOCTOR", "CLIENT"})
    public ResponseEntity<List<DoctorScheduleDtoResponse>> getDoctorSchedule(@PathVariable UUID doctorId) {
        return ResponseEntity.ok(doctorScheduleService.getDoctorSchedules(doctorId));
    }

    @PutMapping("/{doctorId}/schedule")
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<DoctorScheduleDtoResponse> upsertDoctorSchedule(
            @PathVariable UUID doctorId,
            @Valid @RequestBody DoctorScheduleRequest request) {
        return ResponseEntity.ok(doctorScheduleService.upsertDoctorSchedule(doctorId, request));
    }

    @GetMapping("/{doctorId}/schedule/overrides")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"ADMIN", "DOCTOR", "CLIENT"})
    public ResponseEntity<List<DoctorScheduleOverrideDtoResponse>> getDoctorScheduleOverrides(@PathVariable UUID doctorId) {
        return ResponseEntity.ok(doctorScheduleOverrideService.getDoctorScheduleOverrides(doctorId));
    }

    @PutMapping("/{doctorId}/schedule/overrides")
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<DoctorScheduleOverrideDtoResponse> upsertDoctorScheduleOverride(
            @PathVariable UUID doctorId,
            @Valid @RequestBody DoctorScheduleOverrideRequest request) {
        return ResponseEntity.ok(doctorScheduleOverrideService.upsertDoctorScheduleOverride(doctorId, request));
    }

    @DeleteMapping("/{doctorId}/schedule/overrides/{overrideId}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<Void> deleteDoctorScheduleOverride(
            @PathVariable UUID doctorId,
            @PathVariable UUID overrideId) {
        doctorScheduleOverrideService.deleteDoctorScheduleOverride(doctorId, overrideId);
        return ResponseEntity.noContent().build();
    }
}
