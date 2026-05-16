package com.example.animed.controller.client;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.client.ClientDtoResponse;
import com.example.animed.dto.client.RegisterClientDto;
import com.example.animed.dto.client.RegisterClientDtoResponse;
import com.example.animed.dto.client.UpdateClientDtoRequest;
import com.example.animed.service.client.ClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/clients")
@RequiredArgsConstructor
public class ClientController {

    private final ClientService clientService;

    @GetMapping
    @ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
    public ResponseEntity<List<ClientDtoResponse>> getAllClients() {
        List<ClientDtoResponse> allClients = clientService.getAllClients();
        return ResponseEntity.ok(allClients);
    }

    @GetMapping("/{id}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"ADMIN", "DOCTOR", "CLIENT"}, note = "CLIENT может получить только свой профиль, DOCTOR — только профиль связанного клиента.")
    public ResponseEntity<ClientDtoResponse> getClientById(
            @PathVariable UUID id,
            Authentication authentication){
        ClientDtoResponse cdr = clientService.getClientById(id, authentication.getName(), authentication.getAuthorities());
        return ResponseEntity.ok(cdr);
    }

    @PostMapping("/register")
    @ApiAccess(type = ApiAccessType.PUBLIC)
    public ResponseEntity<RegisterClientDtoResponse> registerClient(@Valid @RequestBody RegisterClientDto request){
        RegisterClientDtoResponse crr = clientService.registerClient(request);
        return ResponseEntity.ok(crr);
    }

    @PutMapping("/{id}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"ADMIN", "CLIENT"}, note = "CLIENT может обновить только свой профиль.")
    public ResponseEntity<ClientDtoResponse> updateClient(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateClientDtoRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(clientService.updateClient(id, request, authentication.getName(), authentication.getAuthorities()));
    }
}
