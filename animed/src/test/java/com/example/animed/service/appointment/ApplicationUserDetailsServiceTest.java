package com.example.animed.service.appointment;

import com.example.animed.TestData;
import com.example.animed.repository.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ApplicationUserDetailsServiceTest {
    @Mock
    UserRepository userRepository;

    @InjectMocks
    ApplicationUserDetailsService service;

    @Test
    void loadUserByUsernameMapsRolesToSpringAuthorities() {
        var user = TestData.user("doctor", "Doctor");
        when(userRepository.findByLogin("doctor")).thenReturn(Optional.of(user));

        var details = service.loadUserByUsername("doctor");

        assertThat(details.getUsername()).isEqualTo("doctor");
        assertThat(details.getAuthorities()).extracting("authority").containsExactly("ROLE_DOCTOR");
    }

    @Test
    void loadUserByUsernameThrowsWhenMissing() {
        when(userRepository.findByLogin("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.loadUserByUsername("missing"))
                .isInstanceOf(UsernameNotFoundException.class);
    }
}
