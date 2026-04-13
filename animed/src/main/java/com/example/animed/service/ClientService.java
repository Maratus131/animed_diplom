package com.example.animed.service;

import com.example.animed.dto.ClientDtoResponse;
import com.example.animed.dto.RegisterClientDto;
import com.example.animed.dto.RegisterClientDtoResponse;
import com.example.animed.dto.UpdateClientDtoRequest;
import com.example.animed.entity.Client;
import com.example.animed.entity.Role;
import com.example.animed.entity.User;
import com.example.animed.exception.ClientNotFoundException;
import com.example.animed.repository.ClientRepository;
import com.example.animed.repository.RoleRepository;
import com.example.animed.repository.UserRepository;
import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ClientService {
    private final ClientRepository clientRepository;
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public RegisterClientDtoResponse registerClient(RegisterClientDto request) {
        if (userRepository.existsByLogin(request.getLogin())) {
            throw new IllegalArgumentException("Login is already in use");
        }
        if (clientRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new IllegalArgumentException("Phone number is already in use");
        }

        if (userRepository.existsByEmail(request.getEmail().trim())) {
            throw new IllegalArgumentException("Email is already in use");
        }

        User user = new User();
        user.setLogin(request.getLogin());
        user.setEmail(request.getEmail().trim());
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

    public ClientDtoResponse getClientByUserId(UUID userId) {
        Client client = clientRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ClientNotFoundException(userId));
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

        client.setFirstName(request.getFirstName().trim());
        client.setLastName(request.getLastName().trim());
        client.setPhoneNumber(request.getPhoneNumber().trim());

        return mapToClientDtoResponse(clientRepository.save(client));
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
        response.setLogin(getClientLogin(client));
        response.setEmail(getClientEmail(client));

        return response;
    }

    private String getClientEmail(Client client) {
        if (client.getUser() == null) {
            return null;
        }

        return client.getUser().getEmail();
    }

    private String getClientLogin(Client client) {
        if (client.getUser() == null) {
            return null;
        }

        return client.getUser().getLogin();
    }

    public ClientDtoResponse getClientByPetId(UUID petId) {
        return mapToClientDtoResponse(clientRepository.findClientByPetId(petId));
    }
}
