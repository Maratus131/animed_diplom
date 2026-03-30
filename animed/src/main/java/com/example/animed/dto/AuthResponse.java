package com.example.animed.dto;

import lombok.Data;

import java.util.Set;
import java.util.UUID;

@Data
public class AuthResponse {
    private String token;
    private String tokenType = "Bearer";
    private String refreshToken;
    private UUID userId;
    private String login;
    private Set<String> roles;
}
