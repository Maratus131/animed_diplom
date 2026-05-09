package com.example.animed.service.client;

import com.example.animed.dto.client.ClientDtoResponse;
import com.example.animed.dto.client.RegisterClientDto;
import com.example.animed.dto.client.RegisterClientDtoResponse;
import com.example.animed.dto.client.UpdateClientDtoRequest;
import com.example.animed.entity.client.Client;
import com.example.animed.entity.user.Role;
import com.example.animed.entity.user.User;
import com.example.animed.exception.client.ClientNotFoundException;
import com.example.animed.exception.user.EmailAlreadyExistsException;
import com.example.animed.exception.user.LoginAlreadyExistsException;
import com.example.animed.exception.client.PhoneNumberAlreadyExistsException;
import com.example.animed.repository.client.ClientRepository;
import com.example.animed.repository.appointment.AppointmentRepository;
import com.example.animed.repository.user.RoleRepository;
import com.example.animed.repository.user.UserRepository;
import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ClientService {
    private final ClientRepository clientRepository;
    private final AppointmentRepository appointmentRepository;
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public RegisterClientDtoResponse registerClient(RegisterClientDto request) {
        if (userRepository.existsByLogin(request.getLogin())) {
            throw new LoginAlreadyExistsException(request.getLogin());
        }

        if (clientRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new PhoneNumberAlreadyExistsException(request.getPhoneNumber());
        }

        String normalizedEmail = request.getEmail().trim();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new EmailAlreadyExistsException(normalizedEmail);
        }

        User user = new User();
        user.setLogin(request.getLogin());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        Role role = roleRepository.findByName("Client");
        if (role == null) {
            throw new IllegalStateException("Role Client is not configured");
        }

        user.getRoles().add(role);

        userRepository.save(user);

        Client client = new Client();
        client.setFirstName(request.getFirstName());
        client.setLastName(request.getLastName());
        client.setPhoneNumber(request.getPhoneNumber());
        client.setUser(user);

        clientRepository.save(client);

        return mapToRegisterClientDtoResponse(client, user);
    }

    public List<ClientDtoResponse> getAllClients() {
        return clientRepository.findAll().stream().map(this::mapToClientDtoResponse).toList();
    }

    public ClientDtoResponse getClientById(UUID clientId) {
        Client client = clientRepository.findById(clientId).orElseThrow(() -> new ClientNotFoundException(clientId));
        return mapToClientDtoResponse(client);
    }

    public ClientDtoResponse getClientById(UUID clientId, String login, Iterable<? extends GrantedAuthority> authorities) {
        Client client = clientRepository.findById(clientId)
                .orElseThrow(() -> new ClientNotFoundException(clientId));
        assertCanAccessClient(client, login, authorities);
        return mapToClientDtoResponse(client);
    }

    @Transactional
    public ClientDtoResponse updateClient(UUID clientId, UpdateClientDtoRequest request) {
        Client client = clientRepository.findById(clientId)
                .orElseThrow(() -> new ClientNotFoundException(clientId));

        boolean phoneNumberInUse = clientRepository.existsByPhoneNumber(request.getPhoneNumber())
                && !client.getPhoneNumber().equals(request.getPhoneNumber());
        if (phoneNumberInUse) {
            throw new IllegalArgumentException("Phone number is already in use");
        }

        User user = client.getUser();
        if (user == null) {
            throw new IllegalStateException("Client has no linked user");
        }

        String nextEmail = request.getEmail().trim();
        boolean emailInUse = userRepository.existsByEmail(nextEmail)
                && (user.getEmail() == null || !user.getEmail().equalsIgnoreCase(nextEmail));

        if (emailInUse) {
            throw new EmailAlreadyExistsException(nextEmail);
        }

        client.setFirstName(request.getFirstName().trim());
        client.setLastName(request.getLastName().trim());
        client.setPhoneNumber(request.getPhoneNumber().trim());
        user.setEmail(nextEmail);

        clientRepository.save(client);
        userRepository.save(user);

        return mapToClientDtoResponse(client);
    }

    @Transactional
    public ClientDtoResponse updateClient(
            UUID clientId,
            UpdateClientDtoRequest request,
            String login,
            Iterable<? extends GrantedAuthority> authorities) {
        Client client = clientRepository.findById(clientId)
                .orElseThrow(() -> new ClientNotFoundException(clientId));
        assertCanUpdateClient(client, login, authorities);

        boolean phoneNumberInUse = clientRepository.existsByPhoneNumber(request.getPhoneNumber())
                && !client.getPhoneNumber().equals(request.getPhoneNumber());
        if (phoneNumberInUse) {
            throw new IllegalArgumentException("Phone number is already in use");
        }

        User user = client.getUser();
        if (user == null) {
            throw new IllegalStateException("Client has no linked user");
        }

        String nextEmail = request.getEmail().trim();
        boolean emailInUse = userRepository.existsByEmail(nextEmail)
                && (user.getEmail() == null || !user.getEmail().equalsIgnoreCase(nextEmail));

        if (emailInUse) {
            throw new EmailAlreadyExistsException(nextEmail);
        }

        client.setFirstName(request.getFirstName().trim());
        client.setLastName(request.getLastName().trim());
        client.setPhoneNumber(request.getPhoneNumber().trim());
        user.setEmail(nextEmail);

        clientRepository.save(client);
        userRepository.save(user);

        return mapToClientDtoResponse(client);
    }

    private void assertCanAccessClient(Client client, String login, Iterable<? extends GrantedAuthority> authorities) {
        if (hasRole(authorities, "ROLE_ADMIN")) {
            return;
        }

        if (hasRole(authorities, "ROLE_DOCTOR")) {
            User user = userRepository.findByLogin(login)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            if (user.getDoctor() == null || user.getDoctor().getDoctorId() == null) {
                throw new AccessDeniedException("Access denied");
            }

            boolean related = appointmentRepository.existsByDoctorDoctorIdAndClientClientId(
                    user.getDoctor().getDoctorId(),
                    client.getClientId()
            );
            if (!related) {
                throw new AccessDeniedException("Access denied");
            }
            return;
        }

        if (hasRole(authorities, "ROLE_CLIENT")) {
            User user = userRepository.findByLogin(login)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            if (user.getClient() == null || user.getClient().getClientId() == null) {
                throw new AccessDeniedException("Access denied");
            }
            if (!user.getClient().getClientId().equals(client.getClientId())) {
                throw new AccessDeniedException("Access denied");
            }
            return;
        }

        throw new AccessDeniedException("Access denied");
    }

    private void assertCanUpdateClient(Client client, String login, Iterable<? extends GrantedAuthority> authorities) {
        if (hasRole(authorities, "ROLE_ADMIN")) {
            return;
        }

        if (!hasRole(authorities, "ROLE_CLIENT")) {
            throw new AccessDeniedException("Access denied");
        }

        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (user.getClient() == null || user.getClient().getClientId() == null) {
            throw new AccessDeniedException("Access denied");
        }
        if (!user.getClient().getClientId().equals(client.getClientId())) {
            throw new AccessDeniedException("Access denied");
        }
    }

    private boolean hasRole(Iterable<? extends GrantedAuthority> authorities, String role) {
        if (authorities == null) {
            return false;
        }
        for (GrantedAuthority authority : authorities) {
            if (authority != null && role.equals(authority.getAuthority())) {
                return true;
            }
        }
        return false;
    }

    public RegisterClientDtoResponse mapToRegisterClientDtoResponse(Client client, User user) {
        RegisterClientDtoResponse response = new RegisterClientDtoResponse();

        response.setClientId(client.getClientId());
        response.setFirstName(client.getFirstName());
        response.setLastName(client.getLastName());
        response.setPhoneNumber(client.getPhoneNumber());
        response.setUserId(user.getUserId());
        response.setLogin(user.getLogin());
        response.setEmail(user.getEmail());

        return response;
    }

    public ClientDtoResponse mapToClientDtoResponse(Client client) {
        ClientDtoResponse response = new ClientDtoResponse();
        response.setId(client.getClientId());
        response.setFirstName(client.getFirstName());
        response.setLastName(client.getLastName());
        response.setPhoneNumber(client.getPhoneNumber());
        if (client.getUser() != null) {
            response.setLogin(client.getUser().getLogin());
            response.setEmail(client.getUser().getEmail());
        }
        return response;
    }

    public ClientDtoResponse getClientByPetId(UUID petId) {
        return mapToClientDtoResponse(clientRepository.findClientByPetId(petId));
    }
}
