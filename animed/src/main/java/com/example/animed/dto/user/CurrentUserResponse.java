package com.example.animed.dto.user;

import java.util.Set;
import java.util.UUID;

public record CurrentUserResponse(
        UUID userId,
        Set<String> roles,
        UUID clientId,
        UUID doctorId
) {
}
