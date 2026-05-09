package com.example.animed.service.ai;

import com.example.animed.dto.ai.ExtractResult;
import com.example.animed.entity.service.ServiceCatalog;
import com.example.animed.repository.service.ServiceCatalogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class DecisionService {

    private final ServiceCatalogRepository repository;

    public ServiceCatalog decide(ExtractResult result) {

        List<String> features = result.getFeatures();

        if (features == null || features.isEmpty()) {
            return null;
        }

        List<ServiceCatalog> services =
                repository.findBestByFeatureCodes(features);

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
            return byFeatures.stream().limit(limit).toList();
        }

        List<ServiceCatalog> suggestions = new ArrayList<>(limit);

        String symptomsText = joinSymptoms(result.getSymptoms());
        String urgency = safeLower(result.getUrgency());

        if (containsAny(symptomsText, "вакцин", "привив")) {
            addIfPresent(suggestions, findByExactNameIgnoreCase("Вакцинация"), limit);
        }
        if (containsAny(symptomsText, "зуб", "десн", "рот", "стомат")) {
            addIfPresent(suggestions, findByExactNameIgnoreCase("Стоматологический осмотр"), limit);
        }
        if ("high".equals(urgency) || containsAny(symptomsText, "травм", "кров", "рана", "перелом")) {
            addIfPresent(suggestions, findByExactNameIgnoreCase("Хирургическая консультация"), limit);
        }

        addIfPresent(suggestions, findByExactNameIgnoreCase("Первичный осмотр"), limit);

        return suggestions;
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

    private ServiceCatalog findByExactNameIgnoreCase(String serviceName) {
        if (serviceName == null || serviceName.isBlank()) {
            return null;
        }
        return repository.findAll()
                .stream()
                .filter(s -> s != null && serviceName.equalsIgnoreCase(s.getName()))
                .findFirst()
                .orElse(null);
    }

    private static void addIfPresent(List<ServiceCatalog> out, ServiceCatalog service, int limit) {
        if (out.size() >= limit || service == null) {
            return;
        }
        boolean exists = out.stream().filter(Objects::nonNull).anyMatch(s -> Objects.equals(s.getId(), service.getId()));
        if (!exists) {
            out.add(service);
        }
    }

    private static String joinSymptoms(List<String> symptoms) {
        if (symptoms == null || symptoms.isEmpty()) {
            return "";
        }
        return symptoms.stream().filter(Objects::nonNull).map(String::trim).filter(s -> !s.isBlank()).reduce("", (a, b) -> a.isBlank() ? b : a + " " + b);
    }

    private static String safeLower(String s) {
        return s == null ? "" : s.toLowerCase(Locale.ROOT).trim();
    }

    private static boolean containsAny(String haystack, String... needles) {
        if (haystack == null || haystack.isBlank() || needles == null || needles.length == 0) {
            return false;
        }
        String normalized = safeLower(haystack);
        for (String needle : needles) {
            if (needle == null || needle.isBlank()) {
                continue;
            }
            if (normalized.contains(safeLower(needle))) {
                return true;
            }
        }
        return false;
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
