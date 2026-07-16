package com.example.animed.service.user;

import com.example.animed.TestData;
import com.example.animed.configuration.MailProperties;
import com.example.animed.entity.user.PasswordResetToken;
import com.example.animed.entity.user.User;
import com.example.animed.repository.user.PasswordResetTokenRepository;
import com.example.animed.repository.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PasswordResetServiceTest {
    @Mock
    UserRepository userRepository;
    @Mock
    PasswordResetTokenRepository tokenRepository;
    @Mock
    PasswordEncoder passwordEncoder;
    @Mock
    JavaMailSender mailSender;

    @Test
    void requestResetReturnsFalseForBlankOrUnknownEmail() {
        PasswordResetService service = service();

        assertThat(service.requestReset(" ")).isFalse();
        when(userRepository.findByEmail("missing@test.local")).thenReturn(Optional.empty());
        assertThat(service.requestReset("missing@test.local")).isFalse();
        verify(tokenRepository, never()).save(any());
    }

    @Test
    void requestResetStoresTokenAndSendsMailWhenHostConfigured() {
        User user = TestData.user("client", "Client");
        user.setEmail("client@test.local");
        when(userRepository.findByEmail("client@test.local")).thenReturn(Optional.of(user));
        PasswordResetService service = service();
        ReflectionTestUtils.setField(service, "mailHost", "localhost");

        assertThat(service.requestReset(" client@test.local ")).isTrue();

        verify(tokenRepository).save(any(PasswordResetToken.class));
        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(captor.capture());
        assertThat(captor.getValue().getTo()).containsExactly("client@test.local");
        assertThat(captor.getValue().getText()).contains("/reset-password?token=");
    }

    @Test
    void confirmResetValidatesTokenAndMarksItUsed() throws Exception {
        User user = TestData.user("client", "Client");
        PasswordResetToken token = new PasswordResetToken();
        token.setUser(user);
        token.setTokenHash(hash("raw-token"));
        token.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        when(tokenRepository.findByTokenHash(hash("raw-token"))).thenReturn(Optional.of(token));
        when(passwordEncoder.encode("password123")).thenReturn("encoded");
        PasswordResetService service = service();

        service.confirmReset(" raw-token ", "password123");

        assertThat(user.getPasswordHash()).isEqualTo("encoded");
        assertThat(token.getUsedAt()).isNotNull();
        verify(userRepository).save(user);
        verify(tokenRepository).save(token);
    }

    @Test
    void confirmResetRejectsInvalidUsedExpiredOrWeakTokens() throws Exception {
        PasswordResetService service = service();
        assertThatThrownBy(() -> service.confirmReset("", "password123")).isInstanceOf(BadCredentialsException.class);
        assertThatThrownBy(() -> service.confirmReset("token", "short")).isInstanceOf(IllegalArgumentException.class);

        PasswordResetToken used = new PasswordResetToken();
        used.setUsedAt(LocalDateTime.now());
        used.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        when(tokenRepository.findByTokenHash(hash("used"))).thenReturn(Optional.of(used));
        assertThatThrownBy(() -> service.confirmReset("used", "password123")).isInstanceOf(BadCredentialsException.class);

        PasswordResetToken expired = new PasswordResetToken();
        expired.setExpiresAt(LocalDateTime.now().minusMinutes(1));
        when(tokenRepository.findByTokenHash(hash("expired"))).thenReturn(Optional.of(expired));
        assertThatThrownBy(() -> service.confirmReset("expired", "password123")).isInstanceOf(BadCredentialsException.class);
    }

    private PasswordResetService service() {
        PasswordResetService service = new PasswordResetService(
                userRepository,
                tokenRepository,
                passwordEncoder,
                mailSender,
                new MailProperties("clinic@test.local")
        );
        ReflectionTestUtils.setField(service, "baseUrl", "http://localhost:8080");
        ReflectionTestUtils.setField(service, "frontendBaseUrl", "http://localhost:3000");
        ReflectionTestUtils.setField(service, "mailHost", "");
        return service;
    }

    private String hash(String value) throws Exception {
        byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(digest);
    }
}
