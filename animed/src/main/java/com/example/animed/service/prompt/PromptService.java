package com.example.animed.service.prompt;

import com.example.animed.configuration.PromptsProperties;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;

@Service
public class PromptService {

    private final Path overridesDir;

    public PromptService(PromptsProperties properties) {
        String dir = properties == null ? null : properties.overridesDir();
        if (dir == null || dir.isBlank()) {
            dir = "prompts-overrides";
        }
        this.overridesDir = Paths.get(dir);
    }

    public String load(String name) {
        String safeName = validatePromptName(name);
        Path overridePath = overridesDir.resolve(safeName).normalize();
        if (overridePath.startsWith(overridesDir.normalize()) && Files.exists(overridePath)) {
            try {
                return Files.readString(overridePath, StandardCharsets.UTF_8);
            } catch (Exception e) {
                throw new RuntimeException("Не удалось загрузить промпт из overrides: " + safeName, e);
            }
        }

        try (InputStream is = getClass()
        .getResourceAsStream("/prompts/" + safeName)) {
            return new String(is.readAllBytes(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("Не удалось загрузить промпт " + safeName, e);
        }
    }

    public String loadOverride(String name) {
        String safeName = validatePromptName(name);
        Path overridePath = overridesDir.resolve(safeName).normalize();
        if (!overridePath.startsWith(overridesDir.normalize())) {
            throw new IllegalArgumentException("Некорректное имя промпта");
        }
        if (!Files.exists(overridePath)) {
            return null;
        }
        try {
            return Files.readString(overridePath, StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("Не удалось загрузить override промпта " + safeName, e);
        }
    }

    public void saveOverride(String name, String content) {
        String safeName = validatePromptName(name);
        Path overridePath = overridesDir.resolve(safeName).normalize();
        if (!overridePath.startsWith(overridesDir.normalize())) {
            throw new IllegalArgumentException("Некорректное имя промпта");
        }

        try {
            Files.createDirectories(overridesDir);
            Files.writeString(overridePath, content == null ? "" : content, StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("Не удалось сохранить override промпта " + safeName, e);
        }
    }

    public String apply(String template, Map<String, String> values) {
        String result = template;
        for (var entry:  values.entrySet()) {
            result = result.replace("{{" + entry.getKey() + "}}", entry.getValue());
        }
        return result;
    }

    private String validatePromptName(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Имя промпта не задано");
        }
        String normalized = name.trim();
        if (normalized.contains("..") || normalized.contains("/") || normalized.contains("\\") ) {
            throw new IllegalArgumentException("Некорректное имя промпта");
        }
        if (!normalized.endsWith(".txt")) {
            throw new IllegalArgumentException("Разрешены только .txt промпты");
        }
        return normalized;
    }
}
