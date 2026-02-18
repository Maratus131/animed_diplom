package com.example.animed.service;

import com.example.animed.dto.AddPetDtoRequest;
import com.example.animed.dto.AddPetDtoResponse;
import com.example.animed.entity.Breed;
import com.example.animed.entity.Pet;
import com.example.animed.exception.BreedNotFoundException;
import com.example.animed.exception.ClientNotFoundException;
import com.example.animed.repository.BreedRepository;
import com.example.animed.repository.PetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PetService {
    private final PetRepository peopleRepository;
    private final BreedRepository breedRepository;
    private final FileStorageService fileStorageService;

    @Value("${app.base-url}")
    private String baseUrl;

    public AddPetDtoResponse addPet(
            AddPetDtoRequest request,
            MultipartFile avatar,
            List<MultipartFile> photos) throws IOException {

        Pet pet = new Pet();
        pet.setGender(request.getGender());
        pet.setName(request.getPetName());
        pet.setBirthday(request.getBirthday());
        Breed breed = breedRepository.findById(request.getBreedId()).orElseThrow(() -> new BreedNotFoundException(request.getBreedId()));
        pet.setBreed(breed);
        pet.setGender(request.getGender());
        pet.setWeight(request.getWeight());
        pet.setSterilized(request.isSterilized());

        String savedAvatar = fileStorageService.saveImage(avatar, "pets/avatars");
        pet.setAvatar(savedAvatar != null ? savedAvatar : avatar.getOriginalFilename());

        if (photos != null && !photos.isEmpty()) {
            List<String> photoPaths = photos.stream()
                    .filter(file -> file != null && !file.isEmpty())
                    .map(file -> fileStorageService.saveImage(file, "pets/photos"))
                    .toList();
        }

        peopleRepository.save(pet);

        return mapToAddPetDtoResponse(pet);
    }

    private AddPetDtoResponse mapToAddPetDtoResponse(Pet pet) {
        AddPetDtoResponse response = new AddPetDtoResponse();
        response.setId(pet.getPetId());
        response.setGender(pet.getGender());
        response.setPetName(pet.getName());
        response.setBirthday(pet.getBirthday());
        response.setBreedId(pet.getBreed().getBreedId());
        response.setWeight(pet.getWeight());
        response.setSterilized(pet.isSterilized());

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
}
