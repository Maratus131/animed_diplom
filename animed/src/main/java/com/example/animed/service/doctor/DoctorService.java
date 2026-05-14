package com.example.animed.service.doctor;

import com.example.animed.dto.doctor.DoctorDtoResponse;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.entity.user.Role;
import com.example.animed.entity.doctor.Specialization;
import com.example.animed.entity.user.User;
import com.example.animed.exception.doctor.DoctorNotFoundException;
import com.example.animed.exception.doctor.DoctorDeletionNotAllowedException;
import com.example.animed.exception.user.LoginAlreadyExistsException;
import com.example.animed.exception.doctor.SpecializationNotFoundException;
import com.example.animed.exception.user.UserNotFoundException;
import com.example.animed.repository.appointment.AppointmentRepository;
import com.example.animed.repository.doctor.DoctorRepository;
import com.example.animed.repository.doctor.DoctorScheduleOverrideRepository;
import com.example.animed.repository.doctor.DoctorScheduleRepository;
import com.example.animed.repository.doctor.DoctorSlotRepository;
import com.example.animed.repository.user.RoleRepository;
import com.example.animed.repository.doctor.SpecializationRepository;
import com.example.animed.repository.user.UserRepository;
import com.example.animed.service.FileStorageService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DoctorService {
    private static final String DEFAULT_DOCTOR_AVATAR = "doctors/avatars/doc_mock.png";

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorSlotRepository doctorSlotRepository;
    private final DoctorScheduleRepository doctorScheduleRepository;
    private final DoctorScheduleOverrideRepository doctorScheduleOverrideRepository;
    private final SpecializationRepository specializationRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;

    @Value("${app.base-url}")
    private String baseUrl;

    @Transactional
    public DoctorDtoResponse createDoctor(
            String firstName,
            String lastName,
            Integer specializationId,
            UUID userId,
            String login,
            String password,
            MultipartFile avatar
    ) {
        validateRequiredString("first_name", firstName);
        validateRequiredString("last_name", lastName);
        if (specializationId == null) {
            throw new IllegalArgumentException("specialization_id is required");
        }

        User user = resolveDoctorUser(userId, login, password, null);
        if (user == null) {
            throw new IllegalArgumentException("Doctor account is required: provide user_id or login/password");
        }

        Doctor doctor = new Doctor();
        applyDoctorData(doctor, firstName, lastName, specializationId, user);
        String savedAvatar = fileStorageService.saveImage(avatar, "doctors/avatars");
        doctor.setAvatar(savedAvatar != null ? savedAvatar : DEFAULT_DOCTOR_AVATAR);
        return mapToDto(doctorRepository.save(doctor));
    }

    public List<DoctorDtoResponse> getAllDoctors() {
        return doctorRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<DoctorDtoResponse> getDoctorsByServiceId(Long serviceId) {
        return doctorRepository.findAllByServiceId(serviceId).stream()
                .map(this::mapToDto)
                .toList();
    }

    public DoctorDtoResponse getDoctorById(UUID doctorId) {
        return mapToDto(getDoctorEntityById(doctorId));
    }

    @Transactional
    public DoctorDtoResponse updateDoctor(
            UUID doctorId,
            String firstName,
            String lastName,
            Integer specializationId,
            UUID userId,
            MultipartFile avatar
    ) {
        validateRequiredString("first_name", firstName);
        validateRequiredString("last_name", lastName);
        if (specializationId == null) {
            throw new IllegalArgumentException("specialization_id is required");
        }

        Doctor doctor = getDoctorEntityById(doctorId);
        User currentUser = doctor.getUser();
        User user = resolveDoctorUser(userId, null, null, doctorId);
        if (user == null) {
            user = currentUser;
        }

        applyDoctorData(doctor, firstName, lastName, specializationId, user);
        String savedAvatar = fileStorageService.saveImage(avatar, "doctors/avatars");
        if (savedAvatar != null) {
            if (!DEFAULT_DOCTOR_AVATAR.equals(doctor.getAvatar())) {
                fileStorageService.deleteFile(doctor.getAvatar());
            }
            doctor.setAvatar(savedAvatar);
        } else if (doctor.getAvatar() == null || doctor.getAvatar().isBlank()) {
            doctor.setAvatar(DEFAULT_DOCTOR_AVATAR);
        }
        return mapToDto(doctorRepository.save(doctor));
    }

    @Transactional
    public void deleteDoctor(UUID doctorId) {
        Doctor doctor = getDoctorEntityById(doctorId);
        List<AppointmentStatus> activeStatuses = List.of(AppointmentStatus.NEW, AppointmentStatus.CONFIRMED);
        if (appointmentRepository.existsByDoctorDoctorIdAndStatusIn(doctorId, activeStatuses)) {
            throw new DoctorDeletionNotAllowedException(doctorId);
        }

        List<AppointmentStatus> archiveStatuses = List.of(AppointmentStatus.CANCELLED, AppointmentStatus.COMPLETED, AppointmentStatus.NO_SHOW);
        appointmentRepository.deleteAll(appointmentRepository.findAllByDoctorDoctorIdAndStatusIn(doctorId, archiveStatuses));
        doctorSlotRepository.deleteAll(doctorSlotRepository.findAllByDoctorDoctorId(doctorId));
        doctorScheduleRepository.deleteAll(doctorScheduleRepository.findAllByDoctorDoctorIdOrderByDayOfWeek(doctorId));
        doctorScheduleOverrideRepository.deleteAll(doctorScheduleOverrideRepository.findAllByDoctorDoctorIdOrderByDate(doctorId));

        if (!DEFAULT_DOCTOR_AVATAR.equals(doctor.getAvatar())) {
            fileStorageService.deleteFile(doctor.getAvatar());
        }
        doctorRepository.delete(doctor);
    }

    public Doctor getDoctorEntityById(UUID doctorId) {
        return doctorRepository.findById(doctorId)
                .orElseThrow(() -> new DoctorNotFoundException(doctorId));
    }

    private void validateRequiredString(String fieldName, String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(fieldName + " is required");
        }
    }

    private User resolveDoctorUser(UUID userId, String login, String password, UUID currentDoctorId) {
        if (userId != null) {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new UserNotFoundException(userId));

            validateUserDoctorLink(user, currentDoctorId);
            ensureDoctorRole(user);
            return userRepository.save(user);
        }

        String normalizedLogin = login == null ? null : login.trim();
        String normalizedPassword = password == null ? null : password.trim();
        if (normalizedLogin == null || normalizedLogin.isBlank()) {
            return null;
        }

        if (normalizedPassword == null || normalizedPassword.isBlank()) {
            throw new IllegalArgumentException("password is required when login is provided");
        }
        if (normalizedPassword.length() < 8) {
            throw new IllegalArgumentException("password must be at least 8 characters");
        }

        if (userRepository.existsByLogin(normalizedLogin)) {
            throw new LoginAlreadyExistsException(normalizedLogin);
        }

        User user = new User();
        user.setLogin(normalizedLogin);
        user.setPasswordHash(passwordEncoder.encode(normalizedPassword));
        ensureDoctorRole(user);
        return userRepository.save(user);
    }

    private void validateUserDoctorLink(User user, UUID currentDoctorId) {
        if (user.getDoctor() == null) {
            return;
        }

        UUID linkedDoctorId = user.getDoctor().getDoctorId();
        boolean sameDoctor = currentDoctorId != null && linkedDoctorId != null && linkedDoctorId.equals(currentDoctorId);
        if (!sameDoctor) {
            throw new IllegalArgumentException("User is already linked to a doctor account");
        }
    }

    private void ensureDoctorRole(User user) {
        Role role = roleRepository.findByName("Doctor");
        if (role == null) {
            throw new IllegalStateException("Role Doctor is not configured");
        }

        boolean hasDoctorRole = user.getRoles().stream()
                .anyMatch(existing -> "Doctor".equalsIgnoreCase(existing.getName()));
        if (!hasDoctorRole) {
            user.getRoles().add(role);
        }
    }

    private void applyDoctorData(Doctor doctor, String firstName, String lastName, Integer specializationId, User user) {
        Specialization specialization = specializationRepository.findById(specializationId)
                .orElseThrow(() -> new SpecializationNotFoundException(specializationId));

        doctor.setFirstName(firstName.trim());
        doctor.setLastName(lastName.trim());
        doctor.setSpecialization(specialization);
        doctor.setUser(user);
    }

    private DoctorDtoResponse mapToDto(Doctor doctor) {
        String avatarPath = doctor.getAvatar();
        if (avatarPath == null || avatarPath.isBlank()) {
            avatarPath = DEFAULT_DOCTOR_AVATAR;
        }
        String avatarUrl = fileStorageService.prepareUrl(baseUrl, avatarPath);

        return new DoctorDtoResponse(
                doctor.getDoctorId(),
                doctor.getFirstName(),
                doctor.getLastName(),
                doctor.getUser() == null ? null : doctor.getUser().getUserId(),
                doctor.getSpecialization().getId(),
                doctor.getSpecialization().getName(),
                avatarUrl
        );
    }
}
