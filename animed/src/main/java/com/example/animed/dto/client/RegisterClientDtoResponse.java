package com.example.animed.dto.client;

import java.util.UUID;

public record RegisterClientDtoResponse(
        UUID clientId,
        String firstName,
        String lastName,
        String phoneNumber,
        UUID userId,
        String login,
        String email
) {
}

