package com.example.animed.controller.pet;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.pet.AddPetDtoRequest;
import com.example.animed.dto.pet.PetMedicalCardDto;
import com.example.animed.dto.pet.PetDtoResponse;
import com.example.animed.dto.pet.UpdatePetDtoRequest;
import com.example.animed.service.pet.PetMedicalCardService;
import com.example.animed.service.pet.PetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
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
    private final PetMedicalCardService petMedicalCardService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "ADMIN"}, note = "CLIENT может создавать питомцев только для своего профиля.")
    public ResponseEntity<PetDtoResponse> addPet(
            @Valid @ModelAttribute AddPetDtoRequest request,
            @RequestPart(required = false) MultipartFile avatar,
            @RequestPart(required = false) List<MultipartFile> photos,
            Authentication authentication) throws IOException {
        return ResponseEntity.ok(petService.addPet(request, avatar, photos, authentication.getName(), authentication.getAuthorities()));
    }

    @GetMapping("/{petId}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "DOCTOR", "ADMIN"}, note = "CLIENT и DOCTOR видят только доступных им питомцев.")
    public ResponseEntity<PetDtoResponse> getPetById(
            @PathVariable UUID petId,
            Authentication authentication) {
        return ResponseEntity.ok(petService.getPetById(petId, authentication.getName(), authentication.getAuthorities()));
    }

    @GetMapping("/{petId}/medical-card")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "DOCTOR", "ADMIN"}, note = "CLIENT и DOCTOR видят только доступные им медицинские карты.")
    public ResponseEntity<PetMedicalCardDto> getPetMedicalCard(
            @PathVariable UUID petId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(petMedicalCardService.getPetMedicalCard(
                petId,
                authentication.getName(),
                authentication.getAuthorities()
        ));
    }

    @GetMapping("/client/{clientId}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "DOCTOR", "ADMIN"}, note = "CLIENT видит только своих питомцев, DOCTOR — питомцев своих пациентов.")
    public ResponseEntity<List<PetDtoResponse>> getPetsByClientId(
            @PathVariable UUID clientId,
            Authentication authentication) {
        return ResponseEntity.ok(petService.getAllPetByClientId(clientId, authentication.getName(), authentication.getAuthorities()));
    }

    @PutMapping(value = "/{petId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "ADMIN"}, note = "CLIENT может обновить только своего питомца.")
    public ResponseEntity<PetDtoResponse> updatePet(
            @PathVariable UUID petId,
            @Valid @ModelAttribute UpdatePetDtoRequest request,
            @RequestPart(required = false) MultipartFile avatar,
            Authentication authentication) throws IOException {
        return ResponseEntity.ok(petService.updatePet(petId, request, avatar, authentication.getName(), authentication.getAuthorities()));
    }

    @DeleteMapping("/{petId}")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "ADMIN"}, note = "CLIENT может удалить только своего питомца.")
    public ResponseEntity<Void> deletePet(@PathVariable UUID petId, Authentication authentication) {
        petService.deletePet(petId, authentication.getName(), authentication.getAuthorities());
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/{petId}/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "ADMIN"}, note = "CLIENT может менять фотографии только своего питомца.")
    public ResponseEntity<List<String>> addPetPhotos(
            @PathVariable UUID petId,
            @RequestPart("photos") List<MultipartFile> photos,
            Authentication authentication
    ) throws IOException {
        return ResponseEntity.ok(petService.addPetPhotos(petId, photos, authentication.getName(), authentication.getAuthorities()));
    }

    @DeleteMapping("/{petId}/photos")
    @ApiAccess(type = ApiAccessType.ROLES, roles = {"CLIENT", "ADMIN"}, note = "CLIENT может менять фотографии только своего питомца.")
    public ResponseEntity<List<String>> deletePetPhoto(
            @PathVariable UUID petId,
            @RequestParam String photoUrl,
            Authentication authentication
    ){
        return ResponseEntity.ok(petService.deletePetPhoto(petId, photoUrl, authentication.getName(), authentication.getAuthorities()));
    }

}
