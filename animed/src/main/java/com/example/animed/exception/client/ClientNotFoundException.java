package com.example.animed.exception.client;

import java.util.UUID;

public class ClientNotFoundException extends RuntimeException {
    public ClientNotFoundException(UUID id) {
        super("Client with UUID " + id + " not found");
    }
}
