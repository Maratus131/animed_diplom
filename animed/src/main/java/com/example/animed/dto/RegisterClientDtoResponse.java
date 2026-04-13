package com.example.animed.dto;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import lombok.Data;

import java.util.UUID;

@Data
public class RegisterClientDtoResponse {
    UUID clientId;
    String firstName;
    String lastName;
    String phoneNumber;
    UUID userId;
    String login;
    String email;
}

