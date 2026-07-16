package com.example.animed.service.feature;

import com.example.animed.repository.feature.FeatureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FeatureService {
    private final FeatureRepository featureRepository;

    public String buildCatalog() {
        return featureRepository.findAll()
                .stream()
                .map(f -> f.getCode() + " - " + f.getName())
                .collect(Collectors.joining("\n"));
    }
}
