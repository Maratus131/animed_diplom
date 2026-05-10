package com.example.animed.service.user;

import com.example.animed.configuration.MailProperties;
import com.example.animed.entity.user.PasswordResetToken;
import com.example.animed.entity.user.User;
import com.example.animed.repository.user.PasswordResetTokenRepository;
import com.example.animed.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private static final int TOKEN_BYTES = 32;

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;
    private final MailProperties mailProperties;

    @Value("${app.base-url}")
    private String baseUrl;

    @Value("${app.frontend-base-url:}")
    private String frontendBaseUrl;

    @Value("${spring.mail.host:}")
    private String mailHost;

    private final SecureRandom random = new SecureRandom();

    @Transactional
    public boolean requestReset(String email) {
        if (email == null || email.isBlank()) {
            return false;
        }

        Optional<User> userOpt = userRepository.findByEmail(email.trim());
        if (userOpt.isEmpty()) {
            return false;
        }

        User user = userOpt.get();
        String rawToken = generateToken();
        String tokenHash = sha256Hex(rawToken);

        PasswordResetToken entity = new PasswordResetToken();
        entity.setId(UUID.randomUUID());
        entity.setUser(user);
        entity.setTokenHash(tokenHash);
        entity.setExpiresAt(LocalDateTime.now().plusMinutes(15));
        entity.setUsedAt(null);

        tokenRepository.save(entity);

        sendEmail(user.getEmail(), rawToken);
        return true;
    }

    @Transactional
    public void confirmReset(String token, String newPassword) {
        if (token == null || token.isBlank()) {
            throw new BadCredentialsException("Invalid token");
        }
        if (newPassword == null || newPassword.isBlank()) {
            throw new IllegalArgumentException("New password is required");
        }
        if (newPassword.trim().length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters");
        }

        String tokenHash = sha256Hex(token.trim());
        PasswordResetToken resetToken = tokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new BadCredentialsException("Invalid token"));

        if (resetToken.getUsedAt() != null) {
            throw new BadCredentialsException("Token already used");
        }
        if (resetToken.getExpiresAt() == null || resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadCredentialsException("Token expired");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        resetToken.setUsedAt(LocalDateTime.now());
        tokenRepository.save(resetToken);
    }

    private void sendEmail(String to, String rawToken) {
        if (to == null || to.isBlank()) {
            return;
        }
        if (mailHost == null || mailHost.isBlank()) {
            return;
        }

        String link = frontendBaseUrl == null || frontendBaseUrl.isBlank()
                ? baseUrl
                : frontendBaseUrl;
        if (link.endsWith("/")) {
            link = link.substring(0, link.length() - 1);
        }
        link += "/reset-password?token=" + rawToken;

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setFrom(mailProperties == null ? null : mailProperties.from());
        message.setSubject("Восстановление пароля");
        message.setText("Вы запросили восстановление пароля.\n\n"
                + "Ссылка действует 15 минут:\n"
                + link + "\n\n"
                + "Если вы не запрашивали восстановление, просто проигнорируйте это письмо.");

        mailSender.send(message);
    }

    private String generateToken() {
        byte[] bytes = new byte[TOKEN_BYTES];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256Hex(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(hashed.length * 2);
            for (byte b : hashed) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException("Failed to hash token", e);
        }
    }
}
