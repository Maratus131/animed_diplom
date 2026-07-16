package com.example.animed.service.giga;

import chat.giga.client.GigaChatClient;
import chat.giga.model.ModelResponse;
import chat.giga.model.completion.ChatMessage;
import chat.giga.model.completion.ChatMessageRole;
import chat.giga.model.completion.CompletionRequest;
import chat.giga.model.completion.CompletionResponse;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class GigaChatService {

    private final GigaChatClientFactory gigaChatClientFactory;
    private final GigaChatProperties properties;

    public GigaChatService(GigaChatClientFactory gigaChatClientFactory, GigaChatProperties properties) {
        this.gigaChatClientFactory = gigaChatClientFactory;
        this.properties = properties;
    }

    public List<String> getAvailableModels() {
        GigaChatClient client = gigaChatClientFactory.getClient();
        ModelResponse response = client.models();
        if (response == null || response.data() == null) {
            return List.of();
        }

        return response.data().stream()
                .map(model -> model.id())
                .toList();
    }

    public String generateResponse(String userMessage) {
        return generateResponse(userMessage, properties.getModel());
    }

    public String generateResponse(String userMessage, String model) {
        GigaChatClient client = gigaChatClientFactory.getClient();
        String targetModel = (model == null || model.isBlank()) ? properties.getModel() : model;

        CompletionResponse response = client.completions(
                CompletionRequest.builder()
                        .model(targetModel)
                        .message(ChatMessage.builder()
                                .role(ChatMessageRole.USER)
                                .content(userMessage)
                                .build())
                        .build()
        );

        if (response == null || response.choices() == null || response.choices().isEmpty()) {
            return null;
        }

        if (response.choices().get(0).message() == null) {
            return null;
        }

        return response.choices().get(0).message().content();
    }

    public String getDefaultModel() {
        return properties.getModel();
    }

    public String ask(String systemPrompt, String userMessage) {
        List<ChatMessage> messages = new ArrayList<>(2);
        messages.add(ChatMessage.builder()
                .role(ChatMessageRole.SYSTEM)
                .content(systemPrompt)
                .build());
        messages.add(ChatMessage.builder()
                .role(ChatMessageRole.USER)
                .content(userMessage)
                .build());
        return ask(messages, 0.1f);
    }

    public String ask(List<ChatMessage> messages, float temperature) {
        GigaChatClient client = gigaChatClientFactory.getClient();

        CompletionResponse response = client.completions(
                CompletionRequest.builder()
                        .model(properties.getModel())
                        .messages(messages)
                        .temperature(temperature)
                        .build()
        );

        if (response == null || response.choices() == null || response.choices().isEmpty()) {
            return null;
        }
        if (response.choices().get(0).message() == null) {
            return null;
        }
        return response.choices().get(0).message().content();
    }
}
