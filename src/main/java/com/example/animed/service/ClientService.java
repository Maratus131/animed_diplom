package com.example.animed.service;

import com.example.animed.dto.ClientDtoResponse;
import com.example.animed.dto.RegisterClientDto;
import com.example.animed.dto.RegisterClientDtoResponse;
import com.example.animed.entity.Client;
import com.example.animed.entity.Role;
import com.example.animed.entity.User;
import com.example.animed.repository.ClientRepository;
import com.example.animed.repository.RoleRepository;
import com.example.animed.repository.UserRepository;
import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ClientService {

    @Autowired
    ClientRepository clientRepository;

//    @Autowired
//    PasswordEncoder passwordEncoder;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    UserRepository userRepository;

    @Transactional
    public RegisterClientDtoResponse registerClient(RegisterClientDto request) {
        User user = new User();
        user.setLogin(request.getLogin());
        user.setPasswordHash(request.getPassword());

        Role role = roleRepository.findByName("Client");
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

    public ClientDtoResponse getClientById(UUID clientId) {
        Client client = clientRepository.findById(clientId).orElse(null);
        return mapToClientDtoResponse(client);
    }

    public RegisterClientDtoResponse mapToRegisterClientDtoResponse(Client client, User user) {
        RegisterClientDtoResponse response = new RegisterClientDtoResponse();

        response.setClientId(client.getClientId());
        response.setFirstName(client.getFirstName());
        response.setLastName(client.getLastName());
        response.setPhoneNumber(client.getPhoneNumber());
        response.setUserId(user.getUserId());
        response.setLogin(user.getLogin());

        return response;
    }

    public ClientDtoResponse mapToClientDtoResponse(Client client) {
        ClientDtoResponse response = new ClientDtoResponse();
        response.setId(client.getClientId());
        response.setFirstName(client.getFirstName());
        response.setLastName(client.getLastName());
        response.setPhoneNumber(client.getPhoneNumber());

        return response;
    }
}


