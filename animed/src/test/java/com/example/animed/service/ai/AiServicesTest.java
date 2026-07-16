package com.example.animed.service.ai;

import chat.giga.model.completion.ChatMessage;
import chat.giga.model.completion.ChatMessageRole;
import com.example.animed.TestData;
import com.example.animed.dto.ai.ExtractResult;
import com.example.animed.dto.ai.IntentResult;
import com.example.animed.dto.chat.ChatAction;
import com.example.animed.entity.feature.Feature;
import com.example.animed.entity.service.ServiceCatalog;
import com.example.animed.repository.feature.FeatureRepository;
import com.example.animed.repository.service.ServiceCatalogRepository;
import com.example.animed.service.feature.FeatureService;
import com.example.animed.service.giga.GigaChatService;
import com.example.animed.service.prompt.PromptService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.TestingAuthenticationToken;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyFloat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiServicesTest {
    @Mock
    PromptService promptService;
    @Mock
    GigaChatService gigaChatService;
    @Mock
    FeatureRepository featureRepository;
    @Mock
    ServiceCatalogRepository serviceCatalogRepository;

    JsonHelper jsonHelper = new JsonHelper();
    ObjectMapper mapper = new ObjectMapper();

    @Test
    void jsonHelperExtractsJsonAndRejectsPlainText() {
        assertThat(jsonHelper.extractJson("text {\"intent\":\"other\"} tail")).isEqualTo("{\"intent\":\"other\"}");
        assertThatThrownBy(() -> jsonHelper.extractJson("no json")).isInstanceOf(RuntimeException.class);
    }

    @Test
    void sessionStoreKeepsHistoryAndUserTextOnlyContext() {
        ChatSessionStore store = new ChatSessionStore();
        String sessionId = store.createSession();

        store.appendUser(sessionId, "первое");
        store.appendAssistant(sessionId, "ответ");
        store.appendUser(sessionId, "второе");

        assertThat(store.getHistory(sessionId)).hasSize(3);
        assertThat(store.getUserTextHistory(sessionId)).isEqualTo("первое второе");
        assertThat(store.getHistory(null)).isEmpty();
        store.appendUser("", "ignored");
    }

    @Test
    void decisionServiceChoosesByFeaturesAndMentionedServiceTokens() {
        DecisionService service = new DecisionService(serviceCatalogRepository);
        ExtractResult result = new ExtractResult();
        result.setFeatures(List.of("pain"));
        ServiceCatalog first = TestData.service(1L);
        first.setName("Экстренный осмотр");
        ServiceCatalog second = TestData.service(2L);
        second.setName("Вакцинация");

        when(serviceCatalogRepository.findBestByFeatureCodes(List.of("pain"))).thenReturn(List.of(first, second));
        assertThat(service.decide(result)).isEqualTo(first);
        assertThat(service.suggest(result, 1)).containsExactly(first);
        assertThat(service.suggest(result, 0)).isEmpty();

        when(serviceCatalogRepository.findAll()).thenReturn(List.of(first, second));
        assertThat(service.findMentionedService("нужна вакцинация коту")).isEqualTo(second);
        assertThat(service.findMentionedService("")).isNull();
    }

    @Test
    void intentExtractAndSummaryServicesParseGigaJsonAndValidateResults() {
        when(promptService.load("intent.txt")).thenReturn("{{message}} {{dialog_context}} {{auth_state}}");
        when(promptService.apply(any(), any())).thenReturn("prompt");
        when(gigaChatService.ask("prompt", "")).thenReturn("```{\"intent\":\"symptoms\"}```");
        IntentService intentService = new IntentService(promptService, gigaChatService, mapper, jsonHelper);
        assertThat(intentService.detect("болит", "кот болит", true).getIntent()).isEqualTo("symptoms");

        when(gigaChatService.ask("prompt", "")).thenReturn("{\"intent\":\"unknown\"}");
        assertThatThrownBy(() -> intentService.detect("x")).isInstanceOf(RuntimeException.class);

        Feature valid = new Feature();
        valid.setCode("pain");
        when(promptService.load("extract.txt")).thenReturn("{{message}} {{dialog_context}} {{feature_catalog}}");
        when(gigaChatService.ask("extract-prompt", "")).thenReturn("{\"animal\":\"cat\",\"symptoms\":[\"pain\"],\"features\":[\"pain\",\"bad\"]}");
        when(promptService.apply(eq("{{message}} {{dialog_context}} {{feature_catalog}}"), any())).thenReturn("extract-prompt");
        when(featureRepository.findAll()).thenReturn(List.of(valid));
        ExtractService extractService = new ExtractService(promptService, gigaChatService, mapper, jsonHelper, featureRepository);
        ExtractResult extract = extractService.extract("кот болит", "контекст", "pain - боль");
        assertThat(extract.getFeatures()).containsExactly("pain");

        when(promptService.load("summary.txt")).thenReturn("summary {{animal}}");
        when(promptService.apply(eq("summary {{animal}}"), any())).thenReturn("summary-prompt");
        when(gigaChatService.ask("summary-prompt", "")).thenReturn("{\"summary\":\"кот болит\"}");
        SummaryService summaryService = new SummaryService(promptService, gigaChatService, mapper, jsonHelper);
        assertThat(summaryService.build(extract)).isEqualTo("кот болит");
    }

    @Test
    void chatBotHandlesSymptomsQuestionAndFallbackBranches() {
        ChatSessionStore store = new ChatSessionStore();
        IntentService intentService = org.mockito.Mockito.mock(IntentService.class);
        ExtractService extractService = org.mockito.Mockito.mock(ExtractService.class);
        SummaryService summaryService = org.mockito.Mockito.mock(SummaryService.class);
        FeatureService featureService = org.mockito.Mockito.mock(FeatureService.class);
        DecisionService decisionService = org.mockito.Mockito.mock(DecisionService.class);
        ChatBotService bot = new ChatBotService(
                store,
                promptService,
                gigaChatService,
                intentService,
                extractService,
                summaryService,
                featureService,
                decisionService
        );
        IntentResult symptomsIntent = new IntentResult();
        symptomsIntent.setIntent("symptoms");
        ExtractResult extract = new ExtractResult();
        ServiceCatalog catalog = TestData.service(1L);
        when(intentService.detect(eq("болит лапа"), any(), eq(true))).thenReturn(symptomsIntent);
        when(featureService.buildCatalog()).thenReturn("pain - боль");
        when(extractService.extract(eq("болит лапа"), any(), eq("pain - боль"))).thenReturn(extract);
        when(decisionService.findMentionedService("болит лапа")).thenReturn(null);
        when(decisionService.decide(extract)).thenReturn(catalog);
        when(summaryService.build(extract)).thenReturn("сводка");

        var authenticated = new TestingAuthenticationToken("client", "password");
        authenticated.setAuthenticated(true);
        var response = bot.handle(null, "болит лапа", authenticated);

        assertThat(response.action()).isEqualTo(ChatAction.OFFER_BOOKING_AUTH);
        assertThat(response.service().id()).isEqualTo(1L);
        assertThat(response.suggestBooking()).isTrue();

        IntentResult questionIntent = new IntentResult();
        questionIntent.setIntent("question");
        when(intentService.detect(eq("что такое осмотр"), any(), eq(false))).thenReturn(questionIntent);
        when(decisionService.findMentionedService("что такое осмотр")).thenReturn(catalog);
        var questionResponse = bot.handle("s2", "что такое осмотр", null);
        assertThat(questionResponse.action()).isEqualTo(ChatAction.CLINIC_INFO);

        IntentResult otherIntent = new IntentResult();
        otherIntent.setIntent("other");
        when(intentService.detect(eq("непонятно"), any(), eq(false))).thenReturn(otherIntent);
        var anonymous = new AnonymousAuthenticationToken("key", "anonymous", List.of(() -> "ROLE_ANONYMOUS"));
        var fallback = bot.handle("s3", "непонятно", anonymous);
        assertThat(fallback.action()).isEqualTo(ChatAction.FALLBACK);
        assertThat(fallback.suggestLeaveContacts()).isTrue();
    }

    @Test
    void questionWithoutMentionedServiceUsesGigaAnswerFallback() {
        ChatSessionStore store = new ChatSessionStore();
        IntentService intentService = org.mockito.Mockito.mock(IntentService.class);
        ExtractService extractService = org.mockito.Mockito.mock(ExtractService.class);
        SummaryService summaryService = org.mockito.Mockito.mock(SummaryService.class);
        FeatureService featureService = org.mockito.Mockito.mock(FeatureService.class);
        DecisionService decisionService = org.mockito.Mockito.mock(DecisionService.class);
        ChatBotService bot = new ChatBotService(store, promptService, gigaChatService, intentService, extractService, summaryService, featureService, decisionService);
        IntentResult questionIntent = new IntentResult();
        questionIntent.setIntent("question");
        when(intentService.detect(eq("график работы"), any(), eq(false))).thenReturn(questionIntent);
        when(promptService.load("clinic_info.txt")).thenReturn("info");
        when(decisionService.findMentionedService("график работы")).thenReturn(null);
        when(gigaChatService.ask(any(List.class), anyFloat())).thenReturn("");

        var response = bot.handle("clinic", "график работы", null);

        assertThat(response.action()).isEqualTo(ChatAction.CLINIC_INFO);
        assertThat(response.message()).isNotBlank();
        verify(gigaChatService).ask(any(List.class), eq(0.2f));
    }
}
