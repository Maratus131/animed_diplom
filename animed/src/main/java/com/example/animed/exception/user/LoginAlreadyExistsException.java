package com.example.animed.exception.user;

public class LoginAlreadyExistsException extends RuntimeException {
    public LoginAlreadyExistsException(String login)
    {
        super("Login already exists: " + login);
    }
}
