package com.example.animed.controller.pet;


import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.pet.SpeciesDtoResponse;
import com.example.animed.service.pet.PetDictionaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/species")
@RequiredArgsConstructor
@ApiAccess(type = ApiAccessType.AUTHENTICATED)
public class SpeciesController {
    private final PetDictionaryService petDictionaryService;
    @GetMapping
    public ResponseEntity<List<SpeciesDtoResponse>> getAllSpecies() {
        return ResponseEntity.ok(petDictionaryService.getAllSpecies());
    }
}
