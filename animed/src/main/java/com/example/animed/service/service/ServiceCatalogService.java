package com.example.animed.service.service;

import com.example.animed.dto.service.ServiceCatalogDtoResponse;
import com.example.animed.dto.service.ServiceCatalogUpsertRequest;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.service.ServiceCatalog;
import com.example.animed.exception.doctor.DoctorNotFoundException;
import com.example.animed.exception.service.ServiceCatalogNotFoundException;
import com.example.animed.repository.doctor.DoctorRepository;
import com.example.animed.repository.service.ServiceCatalogRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ServiceCatalogService {

    private final ServiceCatalogRepository serviceCatalogRepository;
    private final DoctorRepository doctorRepository;

    public List<ServiceCatalogDtoResponse> getAllServices() {
        return serviceCatalogRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    public ServiceCatalog getServiceEntityById(Long serviceId) {
        return serviceCatalogRepository.findById(serviceId)
                .orElseThrow(() -> new ServiceCatalogNotFoundException(serviceId));
    }

    @Transactional
    public ServiceCatalogDtoResponse createService(ServiceCatalogUpsertRequest request) {
        validateUniqueName(request.name(), null);

        ServiceCatalog service = new ServiceCatalog();
        applyRequest(service, request);
        return mapToDto(serviceCatalogRepository.save(service));
    }

    @Transactional
    public ServiceCatalogDtoResponse updateService(Long serviceId, ServiceCatalogUpsertRequest request) {
        ServiceCatalog service = getServiceEntityById(serviceId);
        validateUniqueName(request.name(), serviceId);

        applyRequest(service, request);
        return mapToDto(serviceCatalogRepository.save(service));
    }

    private void validateUniqueName(String name, Long currentServiceId) {
        String normalizedName = name == null ? null : name.trim();
        if (normalizedName == null || normalizedName.isBlank()) {
            throw new IllegalArgumentException("name is required");
        }

        boolean exists = currentServiceId == null
                ? serviceCatalogRepository.existsByNameIgnoreCase(normalizedName)
                : serviceCatalogRepository.existsByNameIgnoreCaseAndIdNot(normalizedName, currentServiceId);
        if (exists) {
            throw new IllegalArgumentException("Service name already exists");
        }
    }

    private void applyRequest(ServiceCatalog service, ServiceCatalogUpsertRequest request) {
        service.setName(request.name().trim());
        service.setDescription(request.description() == null ? null : request.description().trim());
        service.setPrice(request.price());
        service.setDurationMinutes(request.durationMinutes());

        Set<Doctor> updatedDoctors = resolveDoctors(request.doctorIds());
        service.getDoctors().clear();
        service.getDoctors().addAll(updatedDoctors);
    }

    private Set<Doctor> resolveDoctors(List<UUID> doctorIds) {
        if (doctorIds == null || doctorIds.isEmpty()) {
            throw new IllegalArgumentException("doctor_ids is required");
        }

        Set<Doctor> doctors = new LinkedHashSet<>(doctorRepository.findAllById(doctorIds));
        if (doctors.size() != new LinkedHashSet<>(doctorIds).size()) {
            List<UUID> foundIds = doctors.stream().map(Doctor::getDoctorId).toList();
            UUID missingDoctorId = doctorIds.stream()
                    .filter(doctorId -> !foundIds.contains(doctorId))
                    .findFirst()
                    .orElse(null);
            throw new DoctorNotFoundException(missingDoctorId);
        }
        return doctors;
    }

    private ServiceCatalogDtoResponse mapToDto(ServiceCatalog service) {
        return new ServiceCatalogDtoResponse(
                service.getId(),
                service.getName(),
                service.getDescription(),
                service.getPrice(),
                service.getDurationMinutes(),
                service.getDoctors().stream().map(Doctor::getDoctorId).toList()
        );
    }
}
