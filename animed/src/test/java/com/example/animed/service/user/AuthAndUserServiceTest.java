package com.example.animed.service.user;

import com.example.animed.TestData;
import com.example.animed.dto.user.LoginRequest;
import com.example.animed.entity.user.User;
import com.example.animed.exception.user.UserNotFoundException;
import com.example.animed.repository.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthAndUserServiceTest {
    @Mock
    AuthenticationManager authenticationManager;
    @Mock
    JwtService jwtService;
    @Mock
    UserRepository userRepository;

    @InjectMocks
    AuthService authService;

    @Test
    void loginAuthenticatesAndReturnsGeneratedTokens() {
        User user = TestData.user("admin", "Admin");
        UserDetails principal = org.springframework.security.core.userdetails.User
                .withUsername("admin")
                .password("hash")
                .authorities("ROLE_ADMIN")
                .build();
        Authentication authentication = mock(Authentication.class);
        when(authentication.getPrincipal()).thenReturn(principal);
        when(authenticationManager.authenticate(argThat(token ->
                token instanceof UsernamePasswordAuthenticationToken
                        && "admin".equals(token.getPrincipal())
        ))).thenReturn(authentication);
        when(userRepository.findByLogin("admin")).thenReturn(Optional.of(user));
        when(jwtService.generateToken(any(UserDetails.class))).thenReturn("access");
        when(jwtService.generateRefreshToken(any(UserDetails.class))).thenReturn("refresh");

        var response = authService.login(new LoginRequest("admin", "password"));

        assertThat(response.accessToken()).isEqualTo("access");
        assertThat(response.refreshToken()).isEqualTo("refresh");
        assertThat(response.login()).isEqualTo("admin");
    }

    @Test
    void refreshValidatesRefreshTokenTypeAndUser() {
        User user = TestData.user("client", "Client");
        when(jwtService.extractUsername("refresh")).thenReturn("client");
        when(userRepository.findByLogin("client")).thenReturn(Optional.of(user));
        when(jwtService.isRefreshTokenValid(any(), any(UserDetails.class))).thenReturn(true);
        when(jwtService.generateToken(any(UserDetails.class))).thenReturn("new-access");
        when(jwtService.generateRefreshToken(any(UserDetails.class))).thenReturn("new-refresh");

        assertThat(authService.refresh("refresh").accessToken()).isEqualTo("new-access");

        when(jwtService.isRefreshTokenValid(any(), any(UserDetails.class))).thenReturn(false);
        assertThatThrownBy(() -> authService.refresh("refresh"))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void getCurrentUserReturnsRoleAndLinkedIds() {
        User user = TestData.user("client", "Client");
        var client = TestData.client();
        client.setUser(user);
        user.setClient(client);
        when(userRepository.findByLogin("client")).thenReturn(Optional.of(user));

        var response = authService.getCurrentUser("client");

        assertThat(response.roles()).containsExactly("Client");
        assertThat(response.clientId()).isEqualTo(client.getClientId());

        when(userRepository.findByLogin("missing")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> authService.getCurrentUser("missing"))
                .isInstanceOf(UserNotFoundException.class);
    }

    @Test
    void userServiceMapsAllUsers() {
        UserService userService = new UserService(userRepository);
        when(userRepository.findAll()).thenReturn(List.of(TestData.user("admin", "Admin")));

        assertThat(userService.getUsersAll()).singleElement().satisfies(user ->
                assertThat(user.roles()).containsExactly("Admin")
        );
    }
}
