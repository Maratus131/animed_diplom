package com.example.animed.dto;

import lombok.Data;

import java.util.Set;
import java.util.UUID;

@Data
public class CurrentUserResponse {
    private UUID userId;
    private String login;
    private String email;
    private Set<String> roles;
    private UUID clientId;
    private UUID doctorId;
}
