package com.example.animed.service;

import com.example.animed.dto.DoctorCreateRequest;
import com.example.animed.dto.DoctorDtoResponse;
import com.example.animed.dto.DoctorUpdateRequest;
import com.example.animed.entity.Doctor;
import com.example.animed.entity.Specialization;
import com.example.animed.entity.User;
import com.example.animed.exception.DoctorNotFoundException;
import com.example.animed.exception.SpecializationNotFoundException;
import com.example.animed.exception.UserNotFoundException;
import com.example.animed.repository.DoctorRepository;
import com.example.animed.repository.SpecializationRepository;
import com.example.animed.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final SpecializationRepository specializationRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;

    @Value("${app.base-url}")
    private String baseUrl;

    @Transactional
    public DoctorDtoResponse createDoctor(DoctorCreateRequest request, MultipartFile avatar) {
        Doctor doctor = new Doctor();
        applyDoctorData(doctor, request.getFirstName(), request.getLastName(), request.getSpecializationId(), request.getUserId());
        String savedAvatar = fileStorageService.saveImage(avatar, "doctors/avatars");
        doctor.setAvatar(savedAvatar);
        return mapToDto(doctorRepository.save(doctor));
    }

    public List<DoctorDtoResponse> getAllDoctors() {
        return doctorRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    public DoctorDtoResponse getDoctorById(UUID doctorId) {
        return mapToDto(getDoctorEntityById(doctorId));
    }

    @Transactional
    public DoctorDtoResponse updateDoctor(UUID doctorId, DoctorUpdateRequest request, MultipartFile avatar) {
        Doctor doctor = getDoctorEntityById(doctorId);
        applyDoctorData(doctor, request.getFirstName(), request.getLastName(), request.getSpecializationId(), request.getUserId());
        String savedAvatar = fileStorageService.saveImage(avatar, "doctors/avatars");
        if (savedAvatar != null) {
            fileStorageService.deleteFile(doctor.getAvatar());
            doctor.setAvatar(savedAvatar);
        }
        return mapToDto(doctorRepository.save(doctor));
    }

    @Transactional
    public void deleteDoctor(UUID doctorId) {
        Doctor doctor = getDoctorEntityById(doctorId);
        fileStorageService.deleteFile(doctor.getAvatar());
        doctorRepository.delete(doctor);
    }

    public Doctor getDoctorEntityById(UUID doctorId) {
        return doctorRepository.findById(doctorId)
                .orElseThrow(() -> new DoctorNotFoundException(doctorId));
    }

    private void applyDoctorData(Doctor doctor, String firstName, String lastName, Integer specializationId, UUID userId) {
        Specialization specialization = specializationRepository.findById(specializationId)
                .orElseThrow(() -> new SpecializationNotFoundException(specializationId));
        User user = null;
        if (userId != null) {
            user = userRepository.findById(userId)
                    .orElseThrow(() -> new UserNotFoundException(userId));
        }

        doctor.setFirstName(firstName.trim());
        doctor.setLastName(lastName.trim());
        doctor.setSpecialization(specialization);
        doctor.setUser(user);
    }

    private DoctorDtoResponse mapToDto(Doctor doctor) {
        DoctorDtoResponse response = new DoctorDtoResponse();
        response.setDoctorId(doctor.getDoctorId());
        response.setFirstName(doctor.getFirstName());
        response.setLastName(doctor.getLastName());
        response.setAvatar(fileStorageService.prepareUrl(baseUrl, doctor.getAvatar()));
        response.setSpecializationId(doctor.getSpecialization().getId());
        response.setSpecializationName(doctor.getSpecialization().getName());
        if (doctor.getUser() != null) {
            response.setUserId(doctor.getUser().getUserId());
        }
        return response;
    }
}
