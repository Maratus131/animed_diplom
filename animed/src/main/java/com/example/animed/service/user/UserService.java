package com.example.animed.service.user;

import com.example.animed.dto.user.UserDtoResponse;
import com.example.animed.entity.user.Role;
import com.example.animed.entity.user.User;
import com.example.animed.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;

    public List<UserDtoResponse> getUsersAll() {
        return userRepository.findAll().stream().map(this::mapToUserDtoResponse).toList();
    }

    public UserDtoResponse mapToUserDtoResponse(User user) {
        UserDtoResponse response = new UserDtoResponse();
        response.setId(user.getUserId());
        response.setLogin(user.getLogin());

        response.setRoles(
                user.getRoles().stream()
                        .map(Role::getName)
                        .collect(Collectors.toSet()));

        return response;
    }
}
