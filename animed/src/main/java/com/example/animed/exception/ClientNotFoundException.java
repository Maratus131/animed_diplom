package com.example.animed.exception;

import java.util.UUID;

public class ClientNotFoundException extends RuntimeException {
    public ClientNotFoundException(UUID id) {
        super("Client with UUID " + id + " not found");
    }
}
