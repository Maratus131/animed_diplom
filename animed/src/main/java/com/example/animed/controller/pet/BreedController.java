package com.example.animed.controller.pet;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.pet.BreedDtoResponse;
import com.example.animed.service.pet.PetDictionaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/breeds")
@RequiredArgsConstructor
@ApiAccess(type = ApiAccessType.AUTHENTICATED)
public class BreedController {
    private final PetDictionaryService petDictionaryService;
    @GetMapping
    public ResponseEntity<List<BreedDtoResponse>> getBreedsBySpeciesId(@RequestParam Long speciesId) {
        return ResponseEntity.ok(petDictionaryService.getBreedsBySpeciesId(speciesId));
    }
}
