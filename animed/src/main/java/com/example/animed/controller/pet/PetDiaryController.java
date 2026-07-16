package com.example.animed.controller.pet;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.pet.AddDiaryNoteRequest;
import com.example.animed.dto.pet.DiaryNoteDto;
import com.example.animed.service.pet.PetDiaryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/pets/{petId}/diary")
@RequiredArgsConstructor
@ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "DOCTOR", "ADMIN"})
public class PetDiaryController {

    private final PetDiaryService petDiaryService;

    @GetMapping
    public ResponseEntity<List<DiaryNoteDto>> getDiary(@PathVariable UUID petId) {
        return ResponseEntity.ok(
                petDiaryService.getAllDiaryNoteByPetId(petId)
        );
    }

    @PostMapping
    public ResponseEntity<Void> addDiaryNote(
            @PathVariable UUID petId,
            @Valid @RequestBody AddDiaryNoteRequest request
    ) {
        petDiaryService.addDiaryNote(petId, request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}
