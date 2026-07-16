package com.example.animed.dto.chat;

public record ChatMessageResponse(
        String sessionId,
        ChatAction action,
        String message,
        ServiceRecommendationDto service,
        String summary,
        boolean suggestBooking,
        boolean suggestLeaveContacts
) {
}

