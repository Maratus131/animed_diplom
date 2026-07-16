package com.example.animed.dto.client;

import java.util.UUID;

public record ClientDtoResponse(
        UUID id,
        String firstName,
        String lastName,
        String email,
        String login,
        String phoneNumber
) {
}
