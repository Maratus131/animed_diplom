package com.example.animed.service.ai;

import com.example.animed.dto.ai.IntentResult;
import com.example.animed.service.giga.GigaChatService;
import com.example.animed.service.prompt.PromptService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class IntentService {

    private static final Set<String> VALID_INTENTS =
            Set.of("symptoms", "question", "other");

    private final PromptService promptService;
    private final GigaChatService gigaChatService;
    private final ObjectMapper mapper;
    private final JsonHelper jsonHelper;

    public IntentResult detect(String message) {
        return detect(message, message, false);
    }

    public IntentResult detect(String message, String dialogContext, boolean isAuthenticated) {

        String template = promptService.load("intent.txt");

        String prompt = promptService.apply(template, Map.of(
                "message", safe(message),
                "dialog_context", safe(dialogContext),
                "auth_state", isAuthenticated ? "authenticated" : "guest"
        ));

        String raw = gigaChatService.ask(prompt, "");
        String json = jsonHelper.extractJson(raw);

        try {

            IntentResult result =
                    mapper.readValue(json, IntentResult.class);

            validate(result);

            return result;

        } catch (Exception e) {
            throw new RuntimeException("Ошибка intent: " + raw, e);
        }
    }

    private void validate(IntentResult result) {

        if (result == null || result.getIntent() == null) {
            throw new RuntimeException("Intent is null");
        }

        if (!VALID_INTENTS.contains(result.getIntent())) {
            throw new RuntimeException(
                    "Unknown intent: " + result.getIntent()
            );
        }
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}
