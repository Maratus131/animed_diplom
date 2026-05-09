package com.example.animed.service.pet;

import com.example.animed.dto.pet.AddPetDtoRequest;
import com.example.animed.dto.pet.PetDtoResponse;
import com.example.animed.dto.pet.UpdatePetDtoRequest;
import com.example.animed.entity.client.Client;
import com.example.animed.entity.pet.Breed;
import com.example.animed.entity.pet.Pet;
import com.example.animed.entity.pet.Species;
import com.example.animed.entity.user.User;
import com.example.animed.exception.client.ClientNotFoundException;
import com.example.animed.exception.pet.PetNotFoundException;
import com.example.animed.exception.pet.SpeciesNotFoundException;
import com.example.animed.repository.client.ClientRepository;
import com.example.animed.repository.pet.BreedRepository;
import com.example.animed.repository.pet.PetRepository;
import com.example.animed.repository.pet.SpeciesRepository;
import com.example.animed.repository.user.UserRepository;
import com.example.animed.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.GrantedAuthority;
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
    private final UserRepository userRepository;

    @Value("${app.base-url}")
    private String baseUrl;

    public PetDtoResponse addPet(
            AddPetDtoRequest request,
            MultipartFile avatar,
            List<MultipartFile> photos,
            String login,
            Iterable<? extends GrantedAuthority> authorities) throws IOException {
        assertCanMutateClientPets(request.getOwnerId(), login, authorities);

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

    public List<PetDtoResponse> getAllPetByClientId(UUID clientId, String login, Iterable<? extends GrantedAuthority> authorities) {
        assertCanReadClientPets(clientId, login, authorities);
        return petRepository.findAllByClientClientId(clientId).stream()
                .map(this::mapToPetDtoResponse)
                .toList();
    }

    public PetDtoResponse getPetById(UUID petId, String login, Iterable<? extends GrantedAuthority> authorities) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));
        assertCanReadClientPets(pet.getClient().getClientId(), login, authorities);
        return mapToPetDtoResponse(pet);
    }

    public PetDtoResponse updatePet(
            UUID petId,
            UpdatePetDtoRequest request,
            MultipartFile avatar,
            String login,
            Iterable<? extends GrantedAuthority> authorities) throws IOException {

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));
        assertCanMutateClientPets(pet.getClient().getClientId(), login, authorities);

        pet.setName(request.getPetName().trim());
        pet.setBirthday(request.getBirthday());
        pet.setSterilized(request.isSterilized());
        pet.setWeight(request.getWeight());
        pet.setChipped(request.isChipped());
        Breed breed = resolveOrCreateBreed(request.getBreed(), request.getSpecies());
        pet.setBreed(breed);
        pet.setGender(request.getGender());

        String savedAvatar = fileStorageService.saveImage(avatar, "pets/avatars");
        if (savedAvatar != null) {
            pet.setAvatar(savedAvatar);
        }

        return mapToPetDtoResponse(petRepository.save(pet));
    }

    public void deletePet(UUID petId, String login, Iterable<? extends GrantedAuthority> authorities) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));
        assertCanMutateClientPets(pet.getClient().getClientId(), login, authorities);

        fileStorageService.deleteFile(pet.getAvatar());
        fileStorageService.deleteFiles(pet.getPhotos());

        petRepository.delete(pet);
    }

    public List<String> addPetPhotos(UUID petId, List<MultipartFile> photos, String login, Iterable<? extends GrantedAuthority> authorities) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));
        assertCanMutateClientPets(pet.getClient().getClientId(), login, authorities);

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

    public List<String> deletePetPhoto(UUID petId, String photoUrl, String login, Iterable<? extends GrantedAuthority> authorities) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new PetNotFoundException(petId));
        assertCanMutateClientPets(pet.getClient().getClientId(), login, authorities);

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

    private void assertCanReadClientPets(UUID clientId, String login, Iterable<? extends GrantedAuthority> authorities) {
        if (hasRole(authorities, "ROLE_ADMIN")) {
            return;
        }

        if (hasRole(authorities, "ROLE_CLIENT")) {
            User user = userRepository.findByLogin(login)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            if (user.getClient() == null || user.getClient().getClientId() == null) {
                throw new AccessDeniedException("Access denied");
            }
            if (!user.getClient().getClientId().equals(clientId)) {
                throw new AccessDeniedException("Access denied");
            }
            return;
        }

        if (hasRole(authorities, "ROLE_DOCTOR")) {
            return;
        }

        throw new AccessDeniedException("Access denied");
    }

    private void assertCanMutateClientPets(UUID clientId, String login, Iterable<? extends GrantedAuthority> authorities) {
        if (hasRole(authorities, "ROLE_ADMIN")) {
            return;
        }

        if (!hasRole(authorities, "ROLE_CLIENT")) {
            throw new AccessDeniedException("Access denied");
        }

        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (user.getClient() == null || user.getClient().getClientId() == null) {
            throw new AccessDeniedException("Access denied");
        }
        if (!user.getClient().getClientId().equals(clientId)) {
            throw new AccessDeniedException("Access denied");
        }
    }

    private boolean hasRole(Iterable<? extends GrantedAuthority> authorities, String role) {
        if (authorities == null) {
            return false;
        }
        for (GrantedAuthority authority : authorities) {
            if (authority != null && role.equals(authority.getAuthority())) {
                return true;
            }
        }
        return false;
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
