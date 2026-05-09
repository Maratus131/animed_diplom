package com.example.animed.controller.client;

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
    public ResponseEntity<List<ClientDtoResponse>> getAllClients() {
        List<ClientDtoResponse> allClients = clientService.getAllClients();
        return ResponseEntity.ok(allClients);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClientDtoResponse> getClientById(
            @PathVariable UUID id,
            Authentication authentication){
        ClientDtoResponse cdr = clientService.getClientById(id, authentication.getName(), authentication.getAuthorities());
        return ResponseEntity.ok(cdr);
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterClientDtoResponse> registerClient(@Valid @RequestBody RegisterClientDto request){
        RegisterClientDtoResponse crr = clientService.registerClient(request);
        return ResponseEntity.ok(crr);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClientDtoResponse> updateClient(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateClientDtoRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(clientService.updateClient(id, request, authentication.getName(), authentication.getAuthorities()));
    }
}
