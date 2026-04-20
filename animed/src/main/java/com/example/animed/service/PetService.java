package com.example.animed.service;

import com.example.animed.dto.AddPetDtoRequest;
import com.example.animed.dto.DiaryNoteDto;
import com.example.animed.dto.PetDtoResponse;
import com.example.animed.dto.UpdatePetDtoRequest;
import com.example.animed.entity.*;
import com.example.animed.exception.ClientNotFoundException;
import com.example.animed.exception.PetNotFoundException;
import com.example.animed.exception.SpeciesNotFoundException;
import com.example.animed.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PetService {
    private final PetRepository petRepository;
    private final BreedRepository breedRepository;
    private final SpeciesRepository speciesRepository;
    private final FileStorageService fileStorageService;
    private final ClientRepository clientRepository;

    @Value("${app.base-url}")
    private String baseUrl;

    public PetDtoResponse addPet(
            AddPetDtoRequest request,
            MultipartFile avatar,
            List<MultipartFile> photos) throws IOException {

        Pet pet = new Pet();
        pet.setName(request.getPetName());
        pet.setBirthday(request.getBirthday());
        Breed breed = resolveOrCreateBreed(request.getBreed(), request.getSpecies());
        pet.setBreed(breed);
        pet.setGender(request.getGender());
        pet.setWeight(request.getWeight());
        pet.setSterilized(request.isSterilized());
        pet.setChipped(request.isChipped());
        Client owner = clientRepository.findById(request.getOwnerId()).orElseThrow(() -> new ClientNotFoundException(request.getOwnerId()));

        pet.setClient(owner);
        String savedAvatar = fileStorageService.saveImage(avatar, "pets/avatars");
        pet.setAvatar(savedAvatar);

        if (photos != null && !photos.isEmpty()) {
            List<String> photoPaths = photos.stream()
                    .filter(file -> file != null && !file.isEmpty())
                    .map(file -> fileStorageService.saveImage(file, "pets/photos"))
                    .toList();
            pet.setPhotos(photoPaths);
        }

        petRepository.save(pet);

        return mapToPetDtoResponse(pet);
    }

    private PetDtoResponse mapToPetDtoResponse(Pet pet) {
        PetDtoResponse response = new PetDtoResponse();
        response.setId(pet.getPetId());
        response.setGender(pet.getGender().name());
        response.setPetName(pet.getName());
        response.setBirthday(pet.getBirthday());
        response.setBreedId(pet.getBreed().getBreedId());
        response.setOwnerId(pet.getClient().getClientId());
        response.setWeight(pet.getWeight());
        response.setSterilized(pet.isSterilized());
        response.setBreedName(pet.getBreed().getName());
        response.setChipped(pet.isChipped());

        if (pet.getAvatar() != null) {
            response.setAvatarUrl(fileStorageService.prepareUrl(baseUrl, pet.getAvatar()));
        }

        if (pet.getPhotos() != null) {
            response.setPhotosUrl(pet.getPhotos().stream()
                    .map(photo -> fileStorageService.prepareUrl(baseUrl, photo))
                    .toList());
        }

        return response;
    }

    public List<PetDtoResponse> getAllPetByClientId(UUID clientId) {
        return petRepository.findAllByClientClientId(clientId).stream()
                .map(this::mapToPetDtoResponse)
                .toList();
    }

    public PetDtoResponse getPetById(UUID petId) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));
        return mapToPetDtoResponse(pet);
    }

    public PetDtoResponse updatePet(
            UUID petId,
            UpdatePetDtoRequest request,
            MultipartFile avatar,
            List<MultipartFile> photos) throws IOException {

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));

        pet.setName(request.getPetName().trim());
        pet.setBirthday(request.getBirthday());
        pet.setSterilized(request.isSterilized());
        pet.setWeight(request.getWeight());
        pet.setChipped(request.isChipped());

        String savedAvatar = fileStorageService.saveImage(avatar, "pets/avatars");
        if (savedAvatar != null) {
            pet.setAvatar(savedAvatar);
        }

        if (photos != null) {
            List<String> photoPaths = photos.stream()
                    .filter(file -> file != null && !file.isEmpty())
                    .map(file -> fileStorageService.saveImage(file, "pets/photos"))
                    .toList();
            pet.setPhotos(new ArrayList<>(photoPaths));
        }

        return mapToPetDtoResponse(petRepository.save(pet));
    }

    public void deletePet(UUID petId) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));

        fileStorageService.deleteFile(pet.getAvatar());
        fileStorageService.deleteFiles(pet.getPhotos());

        petRepository.delete(pet);
    }

    public List<String> addPetPhotos(UUID petId, List<MultipartFile> photos) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));

        List<String> currentPhotos = pet.getPhotos() == null
                ? new ArrayList<>()
                : new ArrayList<>(pet.getPhotos());

        if (photos != null && !photos.isEmpty()) {
            List<String> newPhotos = photos.stream()
                    .filter(file -> file != null && !file.isEmpty())
                    .map(file -> fileStorageService.saveImage(file, "pets/photos"))
                    .toList();

            currentPhotos.addAll(newPhotos);
        }

        pet.setPhotos(currentPhotos);
        petRepository.save(pet);

        return pet.getPhotos().stream()
                .map(photo -> fileStorageService.prepareUrl(baseUrl, photo))
                .toList();
    }

    public List<String> deletePetPhoto(UUID petId, String photoUrl) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));

        List<String> currentPhotos = pet.getPhotos() == null
                ? new ArrayList<>()
                : new ArrayList<>(pet.getPhotos());

        String storedPhotoPath = currentPhotos.stream()
                .filter(path -> fileStorageService.prepareUrl(baseUrl, path).equals(photoUrl))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Photo not found"));

        currentPhotos.remove(storedPhotoPath);
        fileStorageService.deleteFile(storedPhotoPath);

        pet.setPhotos(currentPhotos);
        petRepository.save(pet);

        return currentPhotos.stream()
                .map(photo -> fileStorageService.prepareUrl(baseUrl, photo))
                .toList();
    }

    private Breed resolveOrCreateBreed(String breedName, String speciesName) {
        Species species = speciesRepository.findByNameIgnoreCase(speciesName)
                .orElseThrow(() -> new SpeciesNotFoundException(speciesName));

        String normalizedBreedName = normalizeBreedName(breedName);

        return breedRepository.findByNameIgnoreCaseAndSpeciesSpeciesId(normalizedBreedName, species.getSpeciesId())
                .orElseGet(() -> {
                    Breed breed = new Breed();
                    breed.setName(normalizedBreedName);
                    breed.setSpecies(species);
                    return breedRepository.save(breed);
                });
    }

    private String normalizeBreedName(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Reference value must not be blank");
        }

        return value.trim()
                .replaceAll("\\s+", " ");
    }
}
