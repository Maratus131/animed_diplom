package com.example.animed.controller;

import com.example.animed.dto.ClientDtoResponse;
import com.example.animed.dto.RegisterClientDto;
import com.example.animed.dto.RegisterClientDtoResponse;
import com.example.animed.dto.UpdateClientDtoRequest;
import com.example.animed.service.ClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<ClientDtoResponse> getClientById(@PathVariable UUID id){
        ClientDtoResponse cdr = clientService.getClientById(id);
        return ResponseEntity.ok(cdr);
    }

    @GetMapping("/by-user/{userId}")
    public ResponseEntity<ClientDtoResponse> getClientByUserId(@PathVariable UUID userId) {
        return ResponseEntity.ok(clientService.getClientByUserId(userId));
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterClientDtoResponse> registerClient(@Valid @RequestBody RegisterClientDto request){
        RegisterClientDtoResponse crr = clientService.registerClient(request);
        return ResponseEntity.ok(crr);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClientDtoResponse> updateClient(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateClientDtoRequest request) {
        return ResponseEntity.ok(clientService.updateClient(id, request));
    }
}
