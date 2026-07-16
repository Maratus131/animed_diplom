package com.example.animed.service.user;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {
    JwtService service;
    UserDetails userDetails;

    @BeforeEach
    void setUp() {
        service = new JwtService();
        ReflectionTestUtils.setField(service, "secret", "01234567890123456789012345678901");
        ReflectionTestUtils.setField(service, "expirationMinutes", 30L);
        ReflectionTestUtils.setField(service, "refreshExpirationDays", 7L);
        userDetails = org.springframework.security.core.userdetails.User
                .withUsername("admin")
                .password("hash")
                .authorities("ROLE_ADMIN")
                .build();
    }

    @Test
    void accessAndRefreshTokensContainUsernameAndRespectTokenType() {
        String access = service.generateToken(userDetails);
        String refresh = service.generateRefreshToken(userDetails);

        assertThat(service.extractUsername(access)).isEqualTo("admin");
        assertThat(service.isAccessTokenValid(access, userDetails)).isTrue();
        assertThat(service.isRefreshTokenValid(access, userDetails)).isFalse();
        assertThat(service.isRefreshTokenValid(refresh, userDetails)).isTrue();
        assertThat(service.isAccessTokenValid(refresh, userDetails)).isFalse();
    }
}
