package com.example.animed.controller.admin;

import com.example.animed.dto.admin.AdminDashboardStatsDto;
import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.doctor.DoctorSlotDtoResponse;
import com.example.animed.dto.doctor.GenerateDoctorSlotsRequest;
import com.example.animed.service.admin.AdminStatisticsService;
import com.example.animed.service.doctor.DoctorSlotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
public class AdminController {

    private final DoctorSlotService doctorSlotService;
    private final AdminStatisticsService adminStatisticsService;

    @GetMapping("/statistics")
    public ResponseEntity<AdminDashboardStatsDto> getDashboardStats() {
        return ResponseEntity.ok(adminStatisticsService.getDashboardStats());
    }

    @PostMapping("/doctors/{doctorId}/generate-slots")
    public ResponseEntity<List<DoctorSlotDtoResponse>> generateSlots(
            @PathVariable UUID doctorId,
            @Valid @RequestBody GenerateDoctorSlotsRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorSlotService.generateSlotsForDoctor(doctorId, request));
    }
}
