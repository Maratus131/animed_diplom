package com.example.animed.dto.user;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String login
) {
}
