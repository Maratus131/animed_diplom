package com.example.animed.service.doctor;

import com.example.animed.TestData;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.user.User;
import com.example.animed.exception.doctor.DoctorDeletionNotAllowedException;
import com.example.animed.exception.user.LoginAlreadyExistsException;
import com.example.animed.repository.appointment.AppointmentRepository;
import com.example.animed.repository.doctor.DoctorRepository;
import com.example.animed.repository.doctor.DoctorScheduleOverrideRepository;
import com.example.animed.repository.doctor.DoctorScheduleRepository;
import com.example.animed.repository.doctor.DoctorSlotRepository;
import com.example.animed.repository.doctor.SpecializationRepository;
import com.example.animed.repository.user.RoleRepository;
import com.example.animed.repository.user.UserRepository;
import com.example.animed.service.FileStorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DoctorServiceTest {
    @Mock
    DoctorRepository doctorRepository;
    @Mock
    AppointmentRepository appointmentRepository;
    @Mock
    DoctorSlotRepository doctorSlotRepository;
    @Mock
    DoctorScheduleRepository doctorScheduleRepository;
    @Mock
    DoctorScheduleOverrideRepository doctorScheduleOverrideRepository;
    @Mock
    SpecializationRepository specializationRepository;
    @Mock
    UserRepository userRepository;
    @Mock
    RoleRepository roleRepository;
    @Mock
    PasswordEncoder passwordEncoder;
    @Mock
    FileStorageService fileStorageService;

    @InjectMocks
    DoctorService service;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(service, "baseUrl", "http://localhost:8080");
    }

    @Test
    void createDoctorCreatesLinkedUserAndDefaultAvatarWhenUploadMissing() {
        when(userRepository.existsByLogin("doctor")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encoded");
        when(roleRepository.findByName("Doctor")).thenReturn(TestData.role("Doctor"));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setUserId(UUID.randomUUID());
            return user;
        });
        when(specializationRepository.findById(1)).thenReturn(Optional.of(TestData.specialization(1, "Терапевт")));
        when(fileStorageService.saveImage(null, "doctors/avatars")).thenReturn(null);
        when(fileStorageService.prepareUrl("http://localhost:8080", "doctors/avatars/doc_mock.png")).thenReturn("http://localhost:8080/doctors/avatars/doc_mock.png");
        when(doctorRepository.save(any(Doctor.class))).thenAnswer(invocation -> {
            Doctor doctor = invocation.getArgument(0);
            doctor.setDoctorId(UUID.randomUUID());
            return doctor;
        });

        var result = service.createDoctor(" Иван ", " Ветров ", 1, null, "doctor", "password123", null);

        assertThat(result.firstName()).isEqualTo("Иван");
        assertThat(result.lastName()).isEqualTo("Ветров");
        assertThat(result.specializationName()).isEqualTo("Терапевт");
        assertThat(result.avatar()).contains("doc_mock");
    }

    @Test
    void createDoctorRejectsDuplicateLoginAndWeakAccountData() {
        assertThatThrownBy(() -> service.createDoctor("Иван", "Ветров", 1, null, null, null, null))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> service.createDoctor("Иван", "Ветров", 1, null, "doctor", "short", null))
                .isInstanceOf(IllegalArgumentException.class);

        when(userRepository.existsByLogin("doctor")).thenReturn(true);
        assertThatThrownBy(() -> service.createDoctor("Иван", "Ветров", 1, null, "doctor", "password123", null))
                .isInstanceOf(LoginAlreadyExistsException.class);
    }

    @Test
    void updateDoctorReplacesNonDefaultAvatarAndKeepsExistingUser() {
        Doctor doctor = TestData.doctor();
        doctor.setAvatar("doctors/avatars/old.jpg");
        doctor.setUser(TestData.user("doctor", "Doctor"));
        UUID doctorId = doctor.getDoctorId();
        when(doctorRepository.findById(doctorId)).thenReturn(Optional.of(doctor));
        when(specializationRepository.findById(1)).thenReturn(Optional.of(TestData.specialization(1, "Хирург")));
        when(fileStorageService.saveImage(null, "doctors/avatars")).thenReturn("doctors/avatars/new.jpg");
        when(fileStorageService.prepareUrl("http://localhost:8080", "doctors/avatars/new.jpg")).thenReturn("http://localhost:8080/doctors/avatars/new.jpg");
        when(doctorRepository.save(doctor)).thenReturn(doctor);

        var result = service.updateDoctor(doctorId, " Петр ", " Орлов ", 1, null, null);

        assertThat(result.firstName()).isEqualTo("Петр");
        assertThat(result.specializationName()).isEqualTo("Хирург");
        assertThat(result.avatar()).endsWith("new.jpg");
        verify(fileStorageService).deleteFile("doctors/avatars/old.jpg");
    }

    @Test
    void deleteDoctorRejectsActiveAppointmentsAndCleansArchiveData() {
        Doctor doctor = TestData.doctor();
        doctor.setAvatar("doctors/avatars/custom.jpg");
        UUID doctorId = doctor.getDoctorId();
        when(doctorRepository.findById(doctorId)).thenReturn(Optional.of(doctor));
        when(appointmentRepository.existsByDoctorDoctorIdAndStatusIn(doctorId, List.of(AppointmentStatus.NEW, AppointmentStatus.CONFIRMED)))
                .thenReturn(true);

        assertThatThrownBy(() -> service.deleteDoctor(doctorId))
                .isInstanceOf(DoctorDeletionNotAllowedException.class);

        when(appointmentRepository.existsByDoctorDoctorIdAndStatusIn(doctorId, List.of(AppointmentStatus.NEW, AppointmentStatus.CONFIRMED)))
                .thenReturn(false);
        when(appointmentRepository.findAllByDoctorDoctorIdAndStatusIn(doctorId, List.of(AppointmentStatus.CANCELLED, AppointmentStatus.COMPLETED, AppointmentStatus.NO_SHOW)))
                .thenReturn(List.of());
        when(doctorSlotRepository.findAllByDoctorDoctorId(doctorId)).thenReturn(List.of());
        when(doctorScheduleRepository.findAllByDoctorDoctorIdOrderByDayOfWeek(doctorId)).thenReturn(List.of());
        when(doctorScheduleOverrideRepository.findAllByDoctorDoctorIdOrderByDate(doctorId)).thenReturn(List.of());

        service.deleteDoctor(doctorId);

        verify(fileStorageService).deleteFile("doctors/avatars/custom.jpg");
        verify(doctorRepository).delete(doctor);
    }
}
