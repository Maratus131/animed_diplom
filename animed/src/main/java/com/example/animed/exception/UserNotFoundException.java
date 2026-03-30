package com.example.animed.exception;

import java.util.UUID;

public class UserNotFoundException extends RuntimeException {
    public UserNotFoundException(UUID id) {
        super("User with UUID " + id + " not found");
    }
}
