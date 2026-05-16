package com.example.animed.controller.doctor;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.doctor.SpecializationDtoResponse;
import com.example.animed.service.doctor.SpecializationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/specializations")
@RequiredArgsConstructor
@ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
public class SpecializationController {

    private final SpecializationService specializationService;

    @GetMapping
    public ResponseEntity<List<SpecializationDtoResponse>> getAllSpecializations() {
        return ResponseEntity.ok(specializationService.getAllSpecializations());
    }
}
