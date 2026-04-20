package com.example.animed.configuration;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

@Component
public class AuthCookieHelper {

    public static final String ACCESS_TOKEN_COOKIE = "accessToken";
    public static final String REFRESH_TOKEN_COOKIE = "refreshToken";

    @Value("${app.jwt.expiration-minutes}")
    private long accessExpirationMinutes;

    @Value("${app.jwt.refresh-expiration-days}")
    private long refreshExpirationDays;

    @Value("${app.security.cookie-secure:false}")
    private boolean cookieSecure;

    public void setAuthCookies(HttpServletResponse response, String accessToken, String refreshToken) {
        long accessMaxAgeSeconds = accessExpirationMinutes * 60L;
        long refreshMaxAgeSeconds = refreshExpirationDays * 24L * 60L * 60L;
        appendCookie(response, ACCESS_TOKEN_COOKIE, accessToken, accessMaxAgeSeconds);
        appendCookie(response, REFRESH_TOKEN_COOKIE, refreshToken, refreshMaxAgeSeconds);
    }

    public void clearAuthCookies(HttpServletResponse response) {
        appendCookie(response, ACCESS_TOKEN_COOKIE, "", 0);
        appendCookie(response, REFRESH_TOKEN_COOKIE, "", 0);
    }

    public String readCookie(HttpServletRequest request, String name) {
        if (request.getCookies() == null) {
            return null;
        }
        for (jakarta.servlet.http.Cookie cookie : request.getCookies()) {
            if (name.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }

    private void appendCookie(HttpServletResponse response, String name, String value, long maxAgeSeconds) {
        ResponseCookie cookie = ResponseCookie.from(name, value)
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .maxAge(maxAgeSeconds)
                .sameSite("Lax")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
