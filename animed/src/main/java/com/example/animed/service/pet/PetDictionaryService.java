package com.example.animed.service.pet;

import com.example.animed.dto.BreedDtoResponse;
import com.example.animed.dto.SpeciesDtoResponse;
import com.example.animed.repository.BreedRepository;
import com.example.animed.repository.SpeciesRepository;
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
