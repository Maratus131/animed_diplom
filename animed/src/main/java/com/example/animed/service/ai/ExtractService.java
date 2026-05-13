package com.example.animed.service.ai;

import com.example.animed.dto.ai.ExtractResult;
import com.example.animed.entity.feature.Feature;
import com.example.animed.repository.feature.FeatureRepository;
import com.example.animed.service.giga.GigaChatService;
import com.example.animed.service.prompt.PromptService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExtractService {
    private final PromptService promptService;
    private final GigaChatService giga;
    private final ObjectMapper mapper;
    private final JsonHelper jsonHelper;
    private final FeatureRepository featureRepository;

    public ExtractResult extract(String message, String featureCatalog) {
        return extract(message, message, featureCatalog);
    }

    public ExtractResult extract(String message, String dialogContext, String featureCatalog) {

        String template = promptService.load("extract.txt");

        String prompt = promptService.apply(template, Map.of(
                "message", safe(message),
                "dialog_context", safe(dialogContext),
                "feature_catalog", safe(featureCatalog)
        ));

        String raw = giga.ask(prompt, "");
        String json = jsonHelper.extractJson(raw);

        try {

            ExtractResult result =
                    mapper.readValue(json, ExtractResult.class);

            validateFeatures(result);

            return result;

        } catch (Exception e) {
            throw new RuntimeException("Ошибка extract: " + raw, e);
        }
    }

    private void validateFeatures(ExtractResult result) {

        Set<String> validCodes = featureRepository.findAll()
                .stream()
                .map(Feature::getCode)
                .collect(Collectors.toSet());

        List<String> features = result.getFeatures() == null
                ? List.of()
                : result.getFeatures();

        List<String> filtered = features
                .stream()
                .filter(validCodes::contains)
                .toList();

        result.setFeatures(filtered);
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}

