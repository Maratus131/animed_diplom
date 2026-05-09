package com.example.animed.controller.user;

import com.example.animed.configuration.AuthCookieHelper;
import com.example.animed.dto.user.CurrentUserResponse;
import com.example.animed.dto.user.LoginRequest;
import com.example.animed.dto.user.RefreshTokenRequest;
import com.example.animed.service.user.AuthService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final AuthCookieHelper authCookieHelper;

    @PostMapping("/login")
    public ResponseEntity<Void> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        var authResponse = authService.login(request);
        authCookieHelper.setAuthCookies(response, authResponse.getAccessToken(), authResponse.getRefreshToken());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/refresh")
    public ResponseEntity<Void> refresh(
            @RequestBody(required = false) RefreshTokenRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse response) {
        String refresh = authCookieHelper.readCookie(httpRequest, AuthCookieHelper.REFRESH_TOKEN_COOKIE);
        if ((refresh == null || refresh.isBlank()) && request != null && request.getRefreshToken() != null) {
            refresh = request.getRefreshToken();
        }
        if (refresh == null || refresh.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            var authResponse = authService.refresh(refresh);
            authCookieHelper.setAuthCookies(response, authResponse.getAccessToken(), authResponse.getRefreshToken());
            return ResponseEntity.ok().build();
        } catch (BadCredentialsException | JwtException | IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        authCookieHelper.clearAuthCookies(response);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<CurrentUserResponse> getCurrentUser(Authentication authentication) {
        return ResponseEntity.ok(authService.getCurrentUser(authentication.getName()));
    }
}
