package com.example.animed.service;

import com.example.animed.dto.AuthResponse;
import com.example.animed.dto.CurrentUserResponse;
import com.example.animed.dto.LoginRequest;
import com.example.animed.dto.RefreshTokenRequest;
import com.example.animed.entity.Role;
import com.example.animed.entity.User;
import com.example.animed.exception.UserNotFoundException;
import com.example.animed.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getLogin(), request.getPassword())
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User user = userRepository.findByLogin(userDetails.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("User not found after authentication"));

        return buildAuthResponse(user, userDetails);
    }

    public AuthResponse refresh(RefreshTokenRequest request) {
        String username = jwtService.extractUsername(request.getRefreshToken());
        User user = userRepository.findByLogin(username)
                .orElseThrow(() -> new BadCredentialsException("Invalid refresh token"));
        UserDetails userDetails = buildUserDetails(user);

        if (!jwtService.isRefreshTokenValid(request.getRefreshToken(), userDetails)) {
            throw new BadCredentialsException("Invalid refresh token");
        }

        return buildAuthResponse(user, userDetails);
    }

    private AuthResponse buildAuthResponse(User user, UserDetails userDetails) {
        AuthResponse response = new AuthResponse();
        response.setAccessToken(jwtService.generateToken(userDetails));
        response.setRefreshToken(jwtService.generateRefreshToken(userDetails));
        response.setLogin(user.getLogin());
        return response;
    }

    private UserDetails buildUserDetails(User user) {
        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getLogin())
                .password(user.getPasswordHash())
                .authorities(user.getRoles().stream()
                        .map(role -> new SimpleGrantedAuthority("ROLE_" + role.getName().toUpperCase()))
                        .toList())
                .build();
    }

    public CurrentUserResponse getCurrentUser(String login) {
        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new UserNotFoundException(null));

        CurrentUserResponse response = new CurrentUserResponse();
        response.setUserId(user.getUserId());
        response.setLogin(user.getLogin());
        response.setEmail(user.getEmail());
        response.setRoles(
                user.getRoles().stream()
                        .map(Role::getName)
                        .collect(java.util.stream.Collectors.toSet())
        );

        if (user.getClient() != null) {
            response.setClientId(user.getClient().getClientId());
        }

        if (user.getDoctor() != null) {
            response.setDoctorId(user.getDoctor().getDoctorId());
        }

        return response;
    }
}
