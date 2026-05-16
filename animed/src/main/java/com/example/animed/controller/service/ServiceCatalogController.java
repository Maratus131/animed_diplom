package com.example.animed.controller.service;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.doctor.DoctorDtoResponse;
import com.example.animed.dto.service.ServiceCatalogDtoResponse;
import com.example.animed.dto.service.ServiceCatalogUpsertRequest;
import com.example.animed.service.doctor.DoctorService;
import com.example.animed.service.service.ServiceCatalogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/services")
@RequiredArgsConstructor
public class ServiceCatalogController {

    private final ServiceCatalogService serviceCatalogService;
    private final DoctorService doctorService;

    @GetMapping
    @ApiAccess(type = ApiAccessType.PUBLIC)
    public ResponseEntity<List<ServiceCatalogDtoResponse>> getAllServices() {
        return ResponseEntity.ok(serviceCatalogService.getAllServices());
    }

    @GetMapping("/{serviceId}/doctors")
    @ApiAccess(type = ApiAccessType.PUBLIC)
    public ResponseEntity<List<DoctorDtoResponse>> getDoctorsByServiceId(@PathVariable Long serviceId) {
        serviceCatalogService.getServiceEntityById(serviceId);
        return ResponseEntity.ok(doctorService.getDoctorsByServiceId(serviceId));
    }

    @PostMapping
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<ServiceCatalogDtoResponse> createService(@Valid @RequestBody ServiceCatalogUpsertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(serviceCatalogService.createService(request));
    }

    @PutMapping("/{serviceId}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<ServiceCatalogDtoResponse> updateService(
            @PathVariable Long serviceId,
            @Valid @RequestBody ServiceCatalogUpsertRequest request) {
        return ResponseEntity.ok(serviceCatalogService.updateService(serviceId, request));
    }
}
