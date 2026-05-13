package com.example.animed.service.ai;

import com.example.animed.dto.ai.ExtractResult;
import com.example.animed.entity.service.ServiceCatalog;
import com.example.animed.repository.service.ServiceCatalogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class DecisionService {

    private final ServiceCatalogRepository repository;

    public ServiceCatalog decide(ExtractResult result) {
        List<String> features = result.getFeatures();

        if (features == null || features.isEmpty()) {
            return null;
        }

        List<ServiceCatalog> services = repository.findBestByFeatureCodes(features);

        if (services.isEmpty()) {
            return null;
        }

        return services.getFirst();
    }

    public List<ServiceCatalog> suggest(ExtractResult result, int limit) {
        if (limit <= 0) {
            return List.of();
        }

        List<String> features = result.getFeatures();
        if (features != null && !features.isEmpty()) {
            List<ServiceCatalog> byFeatures = repository.findBestByFeatureCodes(features);
            if (!byFeatures.isEmpty()) {
                return byFeatures.stream().limit(limit).toList();
            }
        }

        return repository.findAll()
                .stream()
                .limit(limit)
                .toList();
    }

    public ServiceCatalog findMentionedService(String message) {
        String normalizedMessage = safeLower(message);
        if (normalizedMessage.isBlank()) {
            return null;
        }

        List<ServiceCatalog> all = repository.findAll();

        ServiceCatalog best = null;
        int bestScore = 0;

        for (ServiceCatalog service : all) {
            if (service == null || service.getName() == null || service.getName().isBlank()) {
                continue;
            }

            String name = safeLower(service.getName());
            if (normalizedMessage.contains(name)) {
                return service;
            }

            int score = tokenMatchScore(normalizedMessage, name);
            if (score > bestScore) {
                bestScore = score;
                best = service;
            }
        }

        return bestScore > 0 ? best : null;
    }

    private static String safeLower(String value) {
        return value == null ? "" : value.toLowerCase(Locale.ROOT).trim();
    }

    private static int tokenMatchScore(String message, String serviceName) {
        if (message == null || message.isBlank() || serviceName == null || serviceName.isBlank()) {
            return 0;
        }

        int score = 0;
        for (String token : serviceName.split("\\s+")) {
            String normalized = token.replaceAll("[^\\p{IsAlphabetic}]", "");
            if (normalized.length() < 4) {
                continue;
            }
            if (message.contains(normalized)) {
                score += 1;
            }
        }
        return score;
    }
}
