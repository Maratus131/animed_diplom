package com.example.animed.dto.pet;

import java.time.LocalDateTime;

public record DiaryNoteDto(
        LocalDateTime createdAt,
        String note
) {
}
