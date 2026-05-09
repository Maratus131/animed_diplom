package com.example.animed.dto.user;

import lombok.Data;

import java.util.Set;
import java.util.UUID;

@Data
public class CurrentUserResponse {
    private UUID userId;
    private Set<String> roles;
    private UUID clientId;
    private UUID doctorId;
}
