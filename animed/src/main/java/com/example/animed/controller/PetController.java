package com.example.animed.controller;

import com.example.animed.dto.AddPetDtoRequest;
import com.example.animed.dto.DeletePetPhotoDtoRequest;
import com.example.animed.dto.PetDtoResponse;
import com.example.animed.dto.UpdatePetDtoRequest;
import com.example.animed.service.PetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/pets")
@RequiredArgsConstructor
public class PetController {

    private final PetService petService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PetDtoResponse> addPet(
            @Valid @ModelAttribute AddPetDtoRequest request,
            @RequestPart(required = false) MultipartFile avatar,
            @RequestPart(required = false) List<MultipartFile> photos) throws IOException {
        return ResponseEntity.ok(petService.addPet(request, avatar, photos));
    }

    @GetMapping("/{petId}")
    public ResponseEntity<PetDtoResponse> getPetById(@PathVariable UUID petId) {
        return ResponseEntity.ok(petService.getPetById(petId));
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<PetDtoResponse>> getPetsByClientId(@PathVariable UUID clientId) {
        return ResponseEntity.ok(petService.getAllPetByClientId(clientId));
    }

    @PutMapping(value = "/{petId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PetDtoResponse> updatePet(
            @PathVariable UUID petId,
            @Valid @ModelAttribute UpdatePetDtoRequest request,
            @RequestPart(required = false) MultipartFile avatar,
            @RequestPart(required = false) List<MultipartFile> photos) throws IOException {
        return ResponseEntity.ok(petService.updatePet(petId, request, avatar, photos));
    }

    @DeleteMapping("/{petId}")
    public ResponseEntity<Void> deletePet(@PathVariable UUID petId) {
        petService.deletePet(petId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/{petId}/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<String>> addPetPhotos(
            @PathVariable UUID petId,
            @RequestPart("photos") List<MultipartFile> photos
    ) throws IOException {
        return ResponseEntity.ok(petService.addPetPhotos(petId, photos));
    }

    @DeleteMapping("/{petId}/photos")
    public ResponseEntity<List<String>> deletePetPhoto(
            @PathVariable UUID petId,
            @RequestParam String photoUrl
    ){
        return ResponseEntity.ok(petService.deletePetPhoto(petId, photoUrl));
    }

}
