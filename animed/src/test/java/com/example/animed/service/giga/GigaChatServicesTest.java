package com.example.animed.service.giga;

import chat.giga.client.GigaChatClient;
import chat.giga.model.Model;
import chat.giga.model.ModelResponse;
import chat.giga.model.completion.ChatMessageRole;
import chat.giga.model.completion.Choice;
import chat.giga.model.completion.ChoiceFinishReason;
import chat.giga.model.completion.ChoiceMessage;
import chat.giga.model.completion.CompletionRequest;
import chat.giga.model.completion.CompletionResponse;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class GigaChatServicesTest {
    @Test
    void propertiesExposeDefaultsAndFactoryRejectsMissingAuthKey() {
        GigaChatProperties properties = new GigaChatProperties();
        assertThat(properties.getModel()).isNotBlank();
        assertThat(properties.getScope()).isNotBlank();
        assertThat(properties.isVerifySslCerts()).isFalse();
        properties.setAuthKey(" ");

        assertThatThrownBy(() -> new GigaChatClientFactory(properties).getClient())
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void serviceGetsModelsAndCompletionsThroughClient() {
        GigaChatClientFactory factory = mock(GigaChatClientFactory.class);
        GigaChatClient client = mock(GigaChatClient.class);
        GigaChatProperties properties = new GigaChatProperties();
        properties.setModel("default-model");
        when(factory.getClient()).thenReturn(client);
        GigaChatService service = new GigaChatService(factory, properties);
        when(client.models()).thenReturn(ModelResponse.builder()
                .data(List.of(Model.builder().id("model-1").build()))
                .build());

        assertThat(service.getAvailableModels()).containsExactly("model-1");
        when(client.models()).thenReturn(null);
        assertThat(service.getAvailableModels()).isEmpty();

        when(client.completions(any(CompletionRequest.class))).thenReturn(completion("answer"));
        assertThat(service.generateResponse("hello", "custom-model")).isEqualTo("answer");
        assertThat(service.generateResponse("hello")).isEqualTo("answer");
        assertThat(service.ask("system", "user")).isEqualTo("answer");
        assertThat(service.getDefaultModel()).isEqualTo("default-model");

        ArgumentCaptor<CompletionRequest> captor = ArgumentCaptor.forClass(CompletionRequest.class);
        org.mockito.Mockito.verify(client, org.mockito.Mockito.atLeastOnce()).completions(captor.capture());
        assertThat(captor.getAllValues()).isNotEmpty();
    }

    @Test
    void serviceReturnsNullForEmptyCompletionResponses() {
        GigaChatClientFactory factory = mock(GigaChatClientFactory.class);
        GigaChatClient client = mock(GigaChatClient.class);
        GigaChatProperties properties = new GigaChatProperties();
        when(factory.getClient()).thenReturn(client);
        GigaChatService service = new GigaChatService(factory, properties);

        when(client.completions(any(CompletionRequest.class))).thenReturn(null);
        assertThat(service.generateResponse("hello", null)).isNull();

        when(client.completions(any(CompletionRequest.class))).thenReturn(CompletionResponse.builder().choices(List.of()).build());
        assertThat(service.ask(List.of(), 0.1f)).isNull();

        when(client.completions(any(CompletionRequest.class))).thenReturn(CompletionResponse.builder()
                .choices(List.of(Choice.builder().message(null).build()))
                .build());
        assertThat(service.generateResponse("hello", null)).isNull();
    }

    private CompletionResponse completion(String content) {
        return CompletionResponse.builder()
                .choices(List.of(Choice.builder()
                        .index(0)
                        .finishReason(ChoiceFinishReason.STOP)
                        .message(ChoiceMessage.builder()
                                .role(ChatMessageRole.ASSISTANT)
                                .content(content)
                                .build())
                        .build()))
                .build();
    }
}
