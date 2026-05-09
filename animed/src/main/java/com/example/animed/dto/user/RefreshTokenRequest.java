package com.example.animed.dto.user;

import lombok.Data;

@Data
public class RefreshTokenRequest {
    /** Опционально: при cookie-аутентификации не передаётся. */
    private String refreshToken;
}
