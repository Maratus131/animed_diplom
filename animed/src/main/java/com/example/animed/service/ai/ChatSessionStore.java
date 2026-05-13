package com.example.animed.service.ai;

import chat.giga.model.completion.ChatMessage;
import chat.giga.model.completion.ChatMessageRole;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ChatSessionStore {

    private static final int MAX_MESSAGES = 20;
    private static final Duration TTL = Duration.ofMinutes(30);

    private final Map<String, Session> sessions = new ConcurrentHashMap<>();

    public String createSession() {
        String id = UUID.randomUUID().toString();
        sessions.put(id, new Session());
        return id;
    }

    public List<ChatMessage> getHistory(String sessionId) {
        if (sessionId == null || sessionId.isBlank()) {
            return List.of();
        }

        purgeExpired();

        Session session = sessions.get(sessionId);
        if (session == null) {
            return List.of();
        }

        session.touch();
        return session.snapshot();
    }

    public String getUserTextHistory(String sessionId) {
        return getHistory(sessionId)
                .stream()
                .filter(message -> message.role() == ChatMessageRole.USER)
                .map(ChatMessage::content)
                .filter(content -> content != null && !content.isBlank())
                .reduce("", (left, right) -> left.isBlank() ? right : left + " " + right);
    }

    public void appendUser(String sessionId, String message) {
        append(sessionId, ChatMessageRole.USER, message);
    }

    public void appendAssistant(String sessionId, String message) {
        append(sessionId, ChatMessageRole.ASSISTANT, message);
    }

    private void append(String sessionId, ChatMessageRole role, String message) {
        if (sessionId == null || sessionId.isBlank()) {
            return;
        }
        if (message == null || message.isBlank()) {
            return;
        }

        purgeExpired();

        Session session = sessions.computeIfAbsent(sessionId, ignored -> new Session());
        session.touch();
        session.add(ChatMessage.builder().role(role).content(message).build());
    }

    private void purgeExpired() {
        Instant now = Instant.now();
        sessions.entrySet().removeIf(entry -> entry.getValue().isExpired(now));
    }

    private static final class Session {
        private final List<ChatMessage> messages = new ArrayList<>();
        private volatile Instant lastAccess = Instant.now();

        synchronized void add(ChatMessage message) {
            messages.add(message);
            if (messages.size() > MAX_MESSAGES) {
                int toRemove = messages.size() - MAX_MESSAGES;
                messages.subList(0, toRemove).clear();
            }
        }

        synchronized List<ChatMessage> snapshot() {
            return List.copyOf(messages);
        }

        void touch() {
            lastAccess = Instant.now();
        }

        boolean isExpired(Instant now) {
            return lastAccess.plus(TTL).isBefore(now);
        }
    }
}
