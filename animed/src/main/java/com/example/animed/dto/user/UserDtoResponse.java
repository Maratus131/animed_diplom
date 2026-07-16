package com.example.animed.dto.user;

import java.util.Set;
import java.util.UUID;

public record UserDtoResponse(
        UUID id,
        String login,
        Set<String> roles
) {
}
