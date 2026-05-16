package com.example.animed.service.pet;

import com.example.animed.TestData;
import com.example.animed.dto.pet.AddDiaryNoteRequest;
import com.example.animed.dto.pet.AddPetDtoRequest;
import com.example.animed.dto.pet.UpdatePetDtoRequest;
import com.example.animed.entity.Gender;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.entity.appointment.AppointmentCard;
import com.example.animed.entity.pet.Breed;
import com.example.animed.entity.pet.DiaryEntry;
import com.example.animed.entity.pet.Pet;
import com.example.animed.exception.pet.SpeciesNotFoundException;
import com.example.animed.repository.appointment.AppointmentCardRepository;
import com.example.animed.repository.appointment.AppointmentRepository;
import com.example.animed.repository.client.ClientRepository;
import com.example.animed.repository.pet.BreedRepository;
import com.example.animed.repository.pet.DiaryEntryRepository;
import com.example.animed.repository.pet.PetRepository;
import com.example.animed.repository.pet.SpeciesRepository;
import com.example.animed.repository.user.UserRepository;
import com.example.animed.service.FileStorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PetServicesTest {
    @Mock
    PetRepository petRepository;
    @Mock
    BreedRepository breedRepository;
    @Mock
    SpeciesRepository speciesRepository;
    @Mock
    FileStorageService fileStorageService;
    @Mock
    ClientRepository clientRepository;
    @Mock
    UserRepository userRepository;
    @Mock
    DiaryEntryRepository diaryEntryRepository;
    @Mock
    AppointmentRepository appointmentRepository;
    @Mock
    AppointmentCardRepository appointmentCardRepository;

    PetService petService;

    @BeforeEach
    void setUp() {
        petService = new PetService(petRepository, breedRepository, speciesRepository, fileStorageService, clientRepository, userRepository);
        ReflectionTestUtils.setField(petService, "baseUrl", "http://localhost:8080");
    }

    @Test
    void addPetAllowsOwnerCreatesMissingBreedAndMapsUrls() throws IOException {
        var client = TestData.client();
        var user = TestData.user("client", "Client");
        user.setClient(client);
        client.setUser(user);
        var species = TestData.species(1L, "Кошка");
        Breed savedBreed = TestData.breed(5L, "Мейн кун", species);

        when(userRepository.findByLogin("client")).thenReturn(Optional.of(user));
        when(speciesRepository.findByNameIgnoreCase("Кошка")).thenReturn(Optional.of(species));
        when(breedRepository.findByNameIgnoreCaseAndSpeciesSpeciesId("Мейн кун", 1L)).thenReturn(Optional.empty());
        when(breedRepository.save(any(Breed.class))).thenReturn(savedBreed);
        when(clientRepository.findById(client.getClientId())).thenReturn(Optional.of(client));
        when(fileStorageService.saveImage(null, "pets/avatars")).thenReturn("pets/avatars/a.jpg");
        when(fileStorageService.prepareUrl("http://localhost:8080", "pets/avatars/a.jpg")).thenReturn("http://localhost:8080/pets/avatars/a.jpg");
        when(petRepository.save(any(Pet.class))).thenAnswer(invocation -> {
            Pet pet = invocation.getArgument(0);
            pet.setPetId(UUID.randomUUID());
            return pet;
        });

        var response = petService.addPet(
                new AddPetDtoRequest("Муся", LocalDate.now().minusYears(1), true, false, 3.5, "  Мейн   кун ", "Кошка", client.getClientId(), Gender.FEMALE),
                null,
                null,
                "client",
                List.of(new SimpleGrantedAuthority("ROLE_CLIENT"))
        );

        assertThat(response.petName()).isEqualTo("Муся");
        assertThat(response.breedName()).isEqualTo("Мейн кун");
        assertThat(response.avatarUrl()).isEqualTo("http://localhost:8080/pets/avatars/a.jpg");
    }

    @Test
    void getAndUpdatePetEnforceOwnerAccess() throws IOException {
        var client = TestData.client();
        var owner = TestData.user("owner", "Client");
        owner.setClient(client);
        client.setUser(owner);
        Pet pet = TestData.pet(client);
        var species = TestData.species(1L, "Кошка");
        var breed = TestData.breed(2L, "Сфинкс", species);

        when(petRepository.findById(pet.getPetId())).thenReturn(Optional.of(pet));
        when(userRepository.findByLogin("owner")).thenReturn(Optional.of(owner));
        when(speciesRepository.findByNameIgnoreCase("Кошка")).thenReturn(Optional.of(species));
        when(breedRepository.findByNameIgnoreCaseAndSpeciesSpeciesId("Сфинкс", 1L)).thenReturn(Optional.of(breed));
        when(petRepository.save(pet)).thenReturn(pet);

        var updated = petService.updatePet(
                pet.getPetId(),
                new UpdatePetDtoRequest(" Луна ", LocalDate.now().minusYears(3), false, 4.1, true, "Сфинкс", "Кошка", Gender.FEMALE),
                null,
                "owner",
                List.of(new SimpleGrantedAuthority("ROLE_CLIENT"))
        );

        assertThat(updated.petName()).isEqualTo("Луна");
        assertThat(updated.breedName()).isEqualTo("Сфинкс");

        var other = TestData.user("other", "Client");
        other.setClient(TestData.client());
        when(userRepository.findByLogin("other")).thenReturn(Optional.of(other));
        assertThatThrownBy(() -> petService.getPetById(
                pet.getPetId(),
                "other",
                List.of(new SimpleGrantedAuthority("ROLE_CLIENT"))
        )).isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void addAndDeletePetPhotosUpdateStoredPaths() {
        var client = TestData.client();
        Pet pet = TestData.pet(client);
        pet.setPhotos(List.of("pets/photos/old.jpg"));
        when(petRepository.findById(pet.getPetId())).thenReturn(Optional.of(pet));
        when(fileStorageService.prepareUrl("http://localhost:8080", "pets/photos/old.jpg")).thenReturn("http://host/old.jpg");
        when(petRepository.save(pet)).thenReturn(pet);

        var remaining = petService.deletePetPhoto(
                pet.getPetId(),
                "http://host/old.jpg",
                "admin",
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );

        assertThat(remaining).isEmpty();
        verify(fileStorageService).deleteFile("pets/photos/old.jpg");
    }

    @Test
    void unknownSpeciesRejectsPetCreation() {
        var client = TestData.client();
        when(speciesRepository.findByNameIgnoreCase("Дракон")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> petService.addPet(
                new AddPetDtoRequest("Искра", LocalDate.now(), false, false, 2.0, "Любая", "Дракон", client.getClientId(), Gender.FEMALE),
                null,
                null,
                "admin",
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        )).isInstanceOf(SpeciesNotFoundException.class);
    }

    @Test
    void dictionaryAndDiaryServicesMapRepositoryResults() {
        var species = TestData.species(1L, "Кошка");
        var breed = TestData.breed(2L, "Сфинкс", species);
        when(speciesRepository.findAll()).thenReturn(List.of(species));
        when(breedRepository.findAllBreedBySpeciesId(1L)).thenReturn(List.of(breed));
        PetDictionaryService dictionaryService = new PetDictionaryService(speciesRepository, breedRepository);

        assertThat(dictionaryService.getAllSpecies()).singleElement().satisfies(dto -> assertThat(dto.name()).isEqualTo("Кошка"));
        assertThat(dictionaryService.getBreedsBySpeciesId(1L)).singleElement().satisfies(dto -> assertThat(dto.name()).isEqualTo("Сфинкс"));

        var pet = TestData.pet(TestData.client());
        DiaryEntry entry = new DiaryEntry();
        entry.setPet(pet);
        entry.setContent("Ел хорошо");
        entry.setCreatedAt(LocalDateTime.now());
        when(petRepository.findById(pet.getPetId())).thenReturn(Optional.of(pet));
        when(diaryEntryRepository.findAllByPetId(pet.getPetId())).thenReturn(List.of(entry));
        PetDiaryService diaryService = new PetDiaryService(diaryEntryRepository, petRepository);

        diaryService.addDiaryNote(pet.getPetId(), new AddDiaryNoteRequest("Заметка"));
        verify(diaryEntryRepository).save(any(DiaryEntry.class));
        assertThat(diaryService.getAllDiaryNoteByPetId(pet.getPetId())).singleElement().satisfies(dto -> assertThat(dto.note()).isEqualTo("Ел хорошо"));
    }

    @Test
    void medicalCardReturnsVisitsVaccinationsAndHistoryForAdmin() {
        var doctor = TestData.doctor();
        var client = TestData.client();
        var pet = TestData.pet(client);
        var catalog = TestData.service(1L);
        catalog.setName("Вакцинация");
        var appointment = TestData.appointment(doctor, client, pet, catalog, LocalDateTime.now().minusMonths(2));
        appointment.setStatus(AppointmentStatus.COMPLETED);
        AppointmentCard card = new AppointmentCard();
        card.setId(UUID.randomUUID());
        card.setAppointment(appointment);
        card.setVaccineName("Nobivac");
        card.setRecommendations("Контроль");
        card.setDoctorNotes("Все спокойно");

        when(petRepository.findById(pet.getPetId())).thenReturn(Optional.of(pet));
        when(appointmentCardRepository.findAllByPetIdAndAppointmentStatus(pet.getPetId(), AppointmentStatus.COMPLETED))
                .thenReturn(List.of(card));
        when(appointmentRepository.findAllByPetPetId(pet.getPetId())).thenReturn(List.of(appointment));
        PetMedicalCardService medicalCardService = new PetMedicalCardService(petRepository, appointmentRepository, appointmentCardRepository, userRepository);

        var result = medicalCardService.getPetMedicalCard(
                pet.getPetId(),
                "admin",
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );

        assertThat(result.visits()).hasSize(1);
        assertThat(result.vaccinations()).singleElement().satisfies(vaccination -> {
            assertThat(vaccination.vaccineName()).isEqualTo("Nobivac");
            assertThat(vaccination.status()).isEqualTo("ACTIVE");
        });
        assertThat(result.history()).hasSize(1);
    }
}
