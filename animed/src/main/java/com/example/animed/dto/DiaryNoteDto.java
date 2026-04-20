package com.example.animed.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDate;

@Data
@AllArgsConstructor
public class DiaryNoteDto {
    LocalDate date;
    String note;
}
