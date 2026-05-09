package com.example.animed.dto.user;

import lombok.Data;

import java.util.Set;
import java.util.UUID;

@Data
public class UserDtoResponse {
    private UUID id;
    private String login;
    private Set<String> roles;
}
