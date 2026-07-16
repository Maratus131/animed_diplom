package com.example.animed.service.bot;

import com.example.animed.dto.bot.FeatureDto;
import com.example.animed.dto.bot.FeatureUpsertRequest;
import com.example.animed.dto.bot.ServiceFeatureWeightDto;
import com.example.animed.dto.bot.ServiceFeatureWeightUpsertRequest;
import com.example.animed.entity.feature.Feature;
import com.example.animed.repository.feature.FeatureRepository;
import com.example.animed.repository.service.ServiceCatalogRepository;
import com.example.animed.repository.service.ServiceFeatureRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BotConfigService {

    private final FeatureRepository featureRepository;
    private final ServiceCatalogRepository serviceCatalogRepository;
    private final ServiceFeatureRepository serviceFeatureRepository;

    public List<FeatureDto> getAllFeatures() {
        return featureRepository.findAll()
                .stream()
                .sorted(Comparator.comparing(Feature::getCode, String.CASE_INSENSITIVE_ORDER))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public FeatureDto createFeature(FeatureUpsertRequest request) {
        String code = normalize(request.code());
        String name = normalize(request.name());

        if (featureRepository.findByCode(code).isPresent()) {
            throw new IllegalArgumentException("Feature code already exists");
        }

        Feature feature = new Feature();
        feature.setCode(code);
        feature.setName(name);
        return toDto(featureRepository.save(feature));
    }

    @Transactional
    public FeatureDto updateFeature(Integer featureId, FeatureUpsertRequest request) {
        Feature feature = featureRepository.findById(featureId)
                .orElseThrow(() -> new IllegalArgumentException("Feature not found"));

        String code = normalize(request.code());
        String name = normalize(request.name());

        featureRepository.findByCode(code)
                .filter(existing -> existing.getId() != featureId)
                .ifPresent(existing -> {
                    throw new IllegalArgumentException("Feature code already exists");
                });

        feature.setCode(code);
        feature.setName(name);
        return toDto(featureRepository.save(feature));
    }

    @Transactional
    public void deleteFeature(Integer featureId) {
        if (!featureRepository.existsById(featureId)) {
            return;
        }
        featureRepository.deleteById(featureId);
    }

    public List<ServiceFeatureWeightDto> getServiceFeatureWeights(Long serviceId) {
        if (!serviceCatalogRepository.existsById(serviceId)) {
            throw new IllegalArgumentException("Service not found");
        }
        return serviceFeatureRepository.findWeightsByServiceId(serviceId);
    }

    @Transactional
    public void replaceServiceFeatureWeights(Long serviceId, List<ServiceFeatureWeightUpsertRequest> weights) {
        if (!serviceCatalogRepository.existsById(serviceId)) {
            throw new IllegalArgumentException("Service not found");
        }

        serviceFeatureRepository.deleteAllByServiceId(serviceId);
        if (weights == null || weights.isEmpty()) {
            return;
        }

        for (ServiceFeatureWeightUpsertRequest item : weights) {
            serviceFeatureRepository.upsertWeight(serviceId, item.featureId(), item.weight());
        }
    }

    private FeatureDto toDto(Feature feature) {
        return new FeatureDto(feature.getId(), feature.getCode(), feature.getName());
    }

    private String normalize(String value) {
        if (value == null) {
            throw new IllegalArgumentException("Value is required");
        }
        String trimmed = value.trim();
        if (trimmed.isBlank()) {
            throw new IllegalArgumentException("Value is required");
        }
        return trimmed;
    }
}

