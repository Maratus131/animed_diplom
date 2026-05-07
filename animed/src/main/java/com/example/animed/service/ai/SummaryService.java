package com.example.animed.service.ai;

import com.example.animed.dto.ai.ExtractResult;
import com.example.animed.dto.ai.SummaryResult;
import com.example.animed.service.giga.GigaChatService;
import com.example.animed.service.prompt.PromptService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class SummaryService {
    private final PromptService promptService;
    private final GigaChatService giga;
    private final ObjectMapper mapper;
    private final JsonHelper jsonHelper;

    public String build(ExtractResult data) {

        String template = promptService.load("summary.txt");

        String prompt = promptService.apply(template, Map.of(
                "animal", toJson(data.getAnimal()),
                "symptoms", toJson(data.getSymptoms()),
                "duration", toJson(data.getDuration()),
                "urgency", toJson(data.getUrgency())
        ));

        String raw = giga.ask(prompt, "");
        String json = jsonHelper.extractJson(raw);

        try {
            return mapper.readValue(json, SummaryResult.class).getSummary();
        } catch (Exception e) {
            throw new RuntimeException("Ошибка summary: " + raw, e);
        }
    }

    private String toJson(Object o) {
        try {
            return mapper.writeValueAsString(o);
        } catch (Exception e) {
            return "null";
        }
    }
}

