package com.example.animed.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RegisterClientDto {
    @NotBlank
    private String login;

    @NotBlank
    private String password;

    @NotBlank
    private String firstName;

    @NotBlank
    private String lastName;

    @NotBlank
    private String phoneNumber;
}
