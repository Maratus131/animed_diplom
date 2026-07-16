package com.example.animed.service.ai;

import chat.giga.model.completion.ChatMessage;
import chat.giga.model.completion.ChatMessageRole;
import com.example.animed.dto.ai.ExtractResult;
import com.example.animed.dto.ai.IntentResult;
import com.example.animed.dto.chat.ChatAction;
import com.example.animed.dto.chat.ChatMessageResponse;
import com.example.animed.dto.chat.ServiceRecommendationDto;
import com.example.animed.entity.service.ServiceCatalog;
import com.example.animed.service.feature.FeatureService;
import com.example.animed.service.giga.GigaChatService;
import com.example.animed.service.prompt.PromptService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatBotService {

    private final ChatSessionStore sessionStore;

    private final PromptService promptService;
    private final GigaChatService gigaChatService;

    private final IntentService intentService;
    private final ExtractService extractService;
    private final SummaryService summaryService;

    private final FeatureService featureService;
    private final DecisionService decisionService;

    public ChatMessageResponse handle(String sessionId, String message, Authentication authentication) {
        String actualSessionId = (sessionId == null || sessionId.isBlank())
                ? sessionStore.createSession()
                : sessionId;

        sessionStore.appendUser(actualSessionId, message);

        boolean isAuthenticated = isAuthenticatedUser(authentication);
        String dialogContext = sessionStore.getUserTextHistory(actualSessionId);

        IntentResult intent = intentService.detect(message, dialogContext, isAuthenticated);

        return switch (intent.getIntent()) {
            case "symptoms" -> handleSymptoms(actualSessionId, message, dialogContext, authentication);
            case "question" -> handleQuestion(actualSessionId, message);
            default -> handleFallback(actualSessionId, authentication);
        };
    }

    private ChatMessageResponse handleSymptoms(String sessionId, String message, String dialogContext, Authentication authentication) {
        String catalog = featureService.buildCatalog();

        ExtractResult extracted = extractService.extract(message, dialogContext, catalog);
        ServiceCatalog mentionedService = decisionService.findMentionedService(message);
        ServiceCatalog service = mentionedService != null
                ? mentionedService
                : decisionService.decide(extracted);
        String summary = summaryService.build(extracted);

        boolean isAuthenticated = isAuthenticatedUser(authentication);

        if (service == null) {
            List<ServiceCatalog> suggestions = decisionService.suggest(extracted, 3);
            ServiceCatalog top = suggestions.isEmpty() ? null : suggestions.getFirst();

            String responseText = buildNoExactMatchResponseText(suggestions, isAuthenticated);
            sessionStore.appendAssistant(sessionId, responseText);

            ChatAction action = top == null
                    ? ChatAction.FALLBACK
                    : isAuthenticated
                    ? ChatAction.OFFER_BOOKING_AUTH
                    : ChatAction.OFFER_LEAVE_CONTACTS_GUEST;

            return new ChatMessageResponse(
                    sessionId,
                    action,
                    responseText,
                    toDto(top),
                    summary,
                    top != null && isAuthenticated,
                    top != null && !isAuthenticated
            );
        }

        ChatAction action = isAuthenticated
                ? ChatAction.OFFER_BOOKING_AUTH
                : ChatAction.OFFER_LEAVE_CONTACTS_GUEST;

        String responseText = buildServiceResponseText(service, isAuthenticated);
        sessionStore.appendAssistant(sessionId, responseText);

        return new ChatMessageResponse(
                sessionId,
                action,
                responseText,
                toDto(service),
                summary,
                isAuthenticated,
                !isAuthenticated
        );
    }

    private ChatMessageResponse handleQuestion(String sessionId, String message) {
        String system = promptService.load("clinic_info.txt");

        ServiceCatalog mentionedService = decisionService.findMentionedService(message);
        if (mentionedService != null) {
            String text = buildServiceInfoText(mentionedService);
            sessionStore.appendAssistant(sessionId, text);
            return new ChatMessageResponse(
                    sessionId,
                    ChatAction.CLINIC_INFO,
                    text,
                    toDto(mentionedService),
                    null,
                    false,
                    false
            );
        }

        List<ChatMessage> messages = new ArrayList<>();
        messages.add(ChatMessage.builder().role(ChatMessageRole.SYSTEM).content(system).build());
        messages.addAll(sessionStore.getHistory(sessionId));

        String answer = gigaChatService.ask(messages, 0.2f);
        if (answer == null || answer.isBlank()) {
            answer = "Не смог сформировать ответ. Попробуйте переформулировать вопрос.";
        }

        sessionStore.appendAssistant(sessionId, answer);
        return new ChatMessageResponse(
                sessionId,
                ChatAction.CLINIC_INFO,
                answer,
                null,
                null,
                false,
                false
        );
    }

    private ChatMessageResponse handleFallback(String sessionId, Authentication authentication) {
        boolean isAuthenticated = isAuthenticatedUser(authentication);

        String text = isAuthenticated
                ? "Уточните, пожалуйста, что вы хотите сделать: подобрать услугу, описать симптомы питомца или задать вопрос о клинике?"
                : "Уточните, пожалуйста, что вы хотите сделать: подобрать услугу, описать симптомы питомца или задать вопрос о клинике? Если хотите записаться без аккаунта, можно оставить имя и телефон.";

        sessionStore.appendAssistant(sessionId, text);
        return new ChatMessageResponse(
                sessionId,
                ChatAction.FALLBACK,
                text,
                null,
                null,
                false,
                !isAuthenticated
        );
    }

    private String buildServiceResponseText(ServiceCatalog service, boolean isAuthenticated) {
        if (service == null) {
            return isAuthenticated
                    ? "Не смог подобрать услугу по описанию. Можете уточнить, что беспокоит питомца?"
                    : "Не смог подобрать услугу по описанию. Можете уточнить, что беспокоит питомца, или оставить имя и телефон для связи с администратором.";
        }

        String base = "Похоже, вам подходит услуга: " + service.getName()
                + ". Стоимость: " + service.getPrice()
                + " ₽. Длительность: " + service.getDurationMinutes()
                + " мин.";

        if (service.getDescription() != null && !service.getDescription().isBlank()) {
            base += " " + service.getDescription();
        }

        return isAuthenticated
                ? base + " Хотите перейти к записи?"
                : base + " Вы можете войти в аккаунт для онлайн-записи или оставить контакты, чтобы администратор связался с вами.";
    }

    private String buildNoExactMatchResponseText(List<ServiceCatalog> suggestions, boolean isAuthenticated) {
        if (suggestions == null || suggestions.isEmpty()) {
            return isAuthenticated
                    ? "Пока не смог подобрать услугу. Уточните, пожалуйста, что нужно питомцу или какие симптомы вы заметили."
                    : "Пока не смог подобрать услугу. Уточните, пожалуйста, что нужно питомцу, или оставьте имя и телефон для связи с администратором.";
        }

        StringBuilder response = new StringBuilder("Могу предложить такие услуги: ");

        for (int i = 0; i < suggestions.size(); i++) {
            ServiceCatalog service = suggestions.get(i);
            if (service == null) {
                continue;
            }
            if (i > 0) {
                response.append("; ");
            }
            response.append(service.getName()).append(" (").append(service.getPrice()).append(" ₽)");
        }

        response.append(". ");
        response.append(isAuthenticated
                ? "Можно перейти к записи и выбрать удобное время."
                : "Для онлайн-записи войдите в аккаунт или оставьте контакты, чтобы администратор связался с вами.");

        return response.toString();
    }

    private String buildServiceInfoText(ServiceCatalog service) {
        String base = service.getName()
                + ". Стоимость: " + service.getPrice()
                + " ₽. Длительность: " + service.getDurationMinutes()
                + " мин.";

        if (service.getDescription() != null && !service.getDescription().isBlank()) {
            base += " " + service.getDescription();
        }

        return base;
    }

    private ServiceRecommendationDto toDto(ServiceCatalog service) {
        if (service == null) {
            return null;
        }
        return new ServiceRecommendationDto(
                service.getId(),
                service.getName(),
                service.getPrice(),
                service.getDurationMinutes(),
                service.getDescription()
        );
    }

    private boolean isAuthenticatedUser(Authentication authentication) {
        if (authentication == null) {
            return false;
        }
        if (authentication instanceof AnonymousAuthenticationToken) {
            return false;
        }
        return authentication.isAuthenticated();
    }
}
