package com.example.animed.service.doctor;

import com.example.animed.dto.doctor.SpecializationDtoResponse;
import com.example.animed.entity.doctor.Specialization;
import com.example.animed.repository.doctor.SpecializationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SpecializationService {

    private final SpecializationRepository specializationRepository;

    public List<SpecializationDtoResponse> getAllSpecializations() {
        return specializationRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    private SpecializationDtoResponse mapToDto(Specialization specialization) {
        SpecializationDtoResponse response = new SpecializationDtoResponse();
        response.setId(specialization.getId());
        response.setName(specialization.getName());
        return response;
    }
}
