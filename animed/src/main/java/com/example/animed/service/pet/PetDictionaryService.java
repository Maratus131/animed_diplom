package com.example.animed.service.pet;

import com.example.animed.dto.pet.BreedDtoResponse;
import com.example.animed.dto.pet.SpeciesDtoResponse;
import com.example.animed.repository.pet.BreedRepository;
import com.example.animed.repository.pet.SpeciesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PetDictionaryService {
    private final SpeciesRepository speciesRepository;
    private final BreedRepository breedRepository;

    public List<SpeciesDtoResponse> getAllSpecies() {
        return speciesRepository.findAll().stream()
                .map(s -> new SpeciesDtoResponse(s.getSpeciesId(), s.getName()))
                .toList();
    }

    public List<BreedDtoResponse> getBreedsBySpeciesId(Long speciesId) {
        return breedRepository.findAllBreedBySpeciesId(speciesId).stream()
                .map(b -> new BreedDtoResponse(b.getBreedId(), b.getName()))
                .toList();
    }
}
