package com.example.animed.service;

import com.example.animed.dto.ai.ExtractResult;
import com.example.animed.entity.ServiceCatalog;
import com.example.animed.repository.ServiceCatalogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DecisionService {

    private final ServiceCatalogRepository repository;

    public ServiceCatalog decide(ExtractResult result) {

        List<String> features = result.getFeatures();

        if (features == null || features.isEmpty()) {
            return fallback();
        }

        List<ServiceCatalog> services =
                repository.findBestByFeatureCodes(features);

        if (services.isEmpty()) {
            return fallback();
        }

        return services.getFirst();
    }

    private ServiceCatalog fallback() {

        return repository.findAll()
                .stream()
                .findFirst()
                .orElse(null);
    }
}
