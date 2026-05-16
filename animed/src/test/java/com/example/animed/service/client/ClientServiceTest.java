package com.example.animed.service.client;

import com.example.animed.TestData;
import com.example.animed.dto.client.RegisterClientDto;
import com.example.animed.dto.client.UpdateClientDtoRequest;
import com.example.animed.entity.client.Client;
import com.example.animed.entity.user.Role;
import com.example.animed.entity.user.User;
import com.example.animed.exception.user.EmailAlreadyExistsException;
import com.example.animed.exception.user.LoginAlreadyExistsException;
import com.example.animed.repository.appointment.AppointmentRepository;
import com.example.animed.repository.client.ClientRepository;
import com.example.animed.repository.user.RoleRepository;
import com.example.animed.repository.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ClientServiceTest {
    @Mock
    ClientRepository clientRepository;
    @Mock
    AppointmentRepository appointmentRepository;
    @Mock
    RoleRepository roleRepository;
    @Mock
    UserRepository userRepository;
    @Mock
    PasswordEncoder passwordEncoder;

    @InjectMocks
    ClientService service;

    @Test
    void registerClientCreatesUserAndClientWithTrimmedEmail() {
        Role role = TestData.role("Client");
        when(userRepository.existsByLogin("client")).thenReturn(false);
        when(clientRepository.existsByPhoneNumber("79990000000")).thenReturn(false);
        when(userRepository.existsByEmail("client@test.local")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encoded");
        when(roleRepository.findByName("Client")).thenReturn(role);
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setUserId(UUID.randomUUID());
            return user;
        });
        when(clientRepository.save(any(Client.class))).thenAnswer(invocation -> {
            Client client = invocation.getArgument(0);
            client.setClientId(UUID.randomUUID());
            return client;
        });

        var result = service.registerClient(new RegisterClientDto(
                "client",
                "password123",
                " client@test.local ",
                "Анна",
                "Соколова",
                "79990000000"
        ));

        assertThat(result.login()).isEqualTo("client");
        assertThat(result.email()).isEqualTo("client@test.local");
        assertThat(result.clientId()).isNotNull();
    }

    @Test
    void registerClientRejectsDuplicateLoginAndEmail() {
        RegisterClientDto request = new RegisterClientDto("client", "password123", "client@test.local", "Анна", "Соколова", "7999");
        when(userRepository.existsByLogin("client")).thenReturn(true);
        assertThatThrownBy(() -> service.registerClient(request)).isInstanceOf(LoginAlreadyExistsException.class);

        when(userRepository.existsByLogin("client")).thenReturn(false);
        when(clientRepository.existsByPhoneNumber("7999")).thenReturn(false);
        when(userRepository.existsByEmail("client@test.local")).thenReturn(true);
        assertThatThrownBy(() -> service.registerClient(request)).isInstanceOf(EmailAlreadyExistsException.class);
    }

    @Test
    void updateClientAllowsOwnerAndRejectsOtherClient() {
        Client client = linkedClient("owner");
        UUID clientId = client.getClientId();
        when(clientRepository.findById(clientId)).thenReturn(Optional.of(client));
        when(clientRepository.existsByPhoneNumber("79991111111")).thenReturn(false);
        when(userRepository.existsByEmail("new@test.local")).thenReturn(false);
        when(userRepository.findByLogin("owner")).thenReturn(Optional.of(client.getUser()));

        var result = service.updateClient(
                clientId,
                new UpdateClientDtoRequest(" Мария ", " Иванова ", "79991111111", " new@test.local "),
                "owner",
                List.of(new SimpleGrantedAuthority("ROLE_CLIENT"))
        );

        assertThat(result.firstName()).isEqualTo("Мария");
        assertThat(result.email()).isEqualTo("new@test.local");

        Client other = linkedClient("other");
        when(clientRepository.findById(clientId)).thenReturn(Optional.of(client));
        when(userRepository.findByLogin("other")).thenReturn(Optional.of(other.getUser()));
        assertThatThrownBy(() -> service.updateClient(
                clientId,
                new UpdateClientDtoRequest("A", "B", "79992222222", "other@test.local"),
                "other",
                List.of(new SimpleGrantedAuthority("ROLE_CLIENT"))
        )).isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void doctorCanReadClientOnlyWhenTheyHaveAppointmentTogether() {
        Client client = linkedClient("client");
        var doctor = TestData.doctor();
        User doctorUser = TestData.user("doctor", "Doctor");
        doctorUser.setDoctor(doctor);
        doctor.setUser(doctorUser);
        when(clientRepository.findById(client.getClientId())).thenReturn(Optional.of(client));
        when(userRepository.findByLogin("doctor")).thenReturn(Optional.of(doctorUser));
        when(appointmentRepository.existsByDoctorDoctorIdAndClientClientId(doctor.getDoctorId(), client.getClientId()))
                .thenReturn(true);

        assertThat(service.getClientById(
                client.getClientId(),
                "doctor",
                List.of(new SimpleGrantedAuthority("ROLE_DOCTOR"))
        ).id()).isEqualTo(client.getClientId());

        when(appointmentRepository.existsByDoctorDoctorIdAndClientClientId(doctor.getDoctorId(), client.getClientId()))
                .thenReturn(false);
        assertThatThrownBy(() -> service.getClientById(
                client.getClientId(),
                "doctor",
                List.of(new SimpleGrantedAuthority("ROLE_DOCTOR"))
        )).isInstanceOf(AccessDeniedException.class);
    }

    private Client linkedClient(String login) {
        Client client = TestData.client();
        User user = TestData.user(login, "Client");
        client.setUser(user);
        user.setClient(client);
        return client;
    }
}
