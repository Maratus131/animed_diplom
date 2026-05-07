package com.example.animed.dto.ai;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ExtractResult {
    private String animal;
    private List<String> symptoms;
    private String duration;
    private String urgency;
    private List<String> features;
}
