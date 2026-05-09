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
import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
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

        IntentResult intent = intentService.detect(message);

        return switch (intent.getIntent()) {
            case "symptoms" -> handleSymptoms(actualSessionId, message, authentication);
            case "question" -> handleQuestion(actualSessionId, message, authentication);
            default -> handleFallback(actualSessionId, authentication);
        };
    }

    private ChatMessageResponse handleSymptoms(String sessionId, String message, Authentication authentication) {
        String catalog = featureService.buildCatalog();

        ExtractResult extracted = extractService.extract(message, catalog);
        ServiceCatalog service = decisionService.decide(extracted);
        String summary = summaryService.build(extracted);

        boolean isAuthenticated = isAuthenticatedUser(authentication);

        if (service == null) {
            List<ServiceCatalog> suggestions = decisionService.suggest(extracted, 3);
            ServiceCatalog top = suggestions.isEmpty() ? null : suggestions.getFirst();

            String responseText = buildNoExactMatchResponseText(extracted, suggestions, isAuthenticated);
            sessionStore.appendAssistant(sessionId, responseText);

            return new ChatMessageResponse(
                    sessionId,
                    ChatAction.FALLBACK,
                    responseText,
                    toDto(top),
                    summary,
                    false,
                    !isAuthenticated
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

    private ChatMessageResponse handleQuestion(String sessionId, String message, Authentication authentication) {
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
                ? "Уточните, пожалуйста, что именно вы хотите: описать симптомы питомца или задать вопрос о клинике?"
                : "Уточните, пожалуйста, что именно вы хотите: описать симптомы питомца или задать вопрос о клинике? Если хотите записаться, можно оставить имя и телефон — администратор свяжется с вами.";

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
                    ? "Не смог подобрать услугу по описанию. Можете уточнить симптомы и длительность?"
                    : "Не смог подобрать услугу по описанию. Можете уточнить симптомы и длительность? Также можно оставить имя и телефон — администратор свяжется с вами.";
        }

        String base = "Похоже, вам подходит услуга: " + service.getName()
                + ". Стоимость: " + service.getPrice()
                + " ₽. Длительность: " + service.getDurationMinutes()
                + " мин.";

        if (service.getDescription() != null && !service.getDescription().isBlank()) {
            base += " " + service.getDescription();
        }

        return isAuthenticated
                ? base + " Хотите записаться на приём?"
                : base + " Хотите оставить контакты для записи? (имя и телефон)";
    }

    private String buildNoExactMatchResponseText(ExtractResult extracted, List<ServiceCatalog> suggestions, boolean isAuthenticated) {
        String disclaimer = "Я могу подсказать только ориентировочно и не заменяю консультацию ветеринара. "
                + "Если состояние ухудшается или есть признаки опасности (кровь, судороги, травма, выраженная одышка) — лучше срочно обратиться к врачу.";

        if (suggestions == null || suggestions.isEmpty()) {
            return (isAuthenticated
                    ? "Не смог сопоставить симптомы с услугой. " + disclaimer + " Можете уточнить симптомы и длительность?"
                    : "Не смог сопоставить симптомы с услугой. " + disclaimer + " Можете уточнить симптомы и длительность? Также можно оставить имя и телефон — администратор свяжется с вами."
            );
        }

        StringBuilder sb = new StringBuilder();
        sb.append("Точного совпадения по симптомам не нашёл. ").append(disclaimer).append(" ");
        sb.append("Ближе всего могут подойти: ");

        for (int i = 0; i < suggestions.size(); i++) {
            ServiceCatalog s = suggestions.get(i);
            if (s == null) {
                continue;
            }
            if (i > 0) {
                sb.append("; ");
            }
            sb.append(s.getName()).append(" (").append(s.getPrice()).append(" ₽)");
        }
        sb.append(". ");
        sb.append("Подскажите, пожалуйста: сколько лет питомцу и как давно началось?");

        if (!isAuthenticated) {
            sb.append(" Если хотите, можете оставить имя и телефон — администратор свяжется с вами.");
        }

        return sb.toString();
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
