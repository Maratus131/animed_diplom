package com.example.animed.service.prompt;

import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Service
public class PromptService {
    public String load(String name) {
        try (InputStream is = getClass()
        .getResourceAsStream("/prompts/"+name)) {
            return new String(is.readAllBytes(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("Не удалось загрузить промпт " + name, e);
        }
    }

    public String apply(String template, Map<String, String> values) {
        String result = template;
        for (var entry:  values.entrySet()) {
            result = result.replace("{{" + entry.getKey() + "}}", entry.getValue());
        }
        return result;
    }
}
