package com.example.animed.dto.client;

import lombok.Data;

import java.util.UUID;

@Data
public class ClientDtoResponse {
    private UUID id;
    private String firstName;
    private String lastName;
    private String email;
    private String login;
    private String phoneNumber;
}
