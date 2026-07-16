package com.example.animed.service.ai;

import org.springframework.stereotype.Component;

@Component
public class JsonHelper {

    public String extractJson(String raw) {
        int start = raw.indexOf("{");
        int end = raw.lastIndexOf("}");

        if (start == -1 || end == -1) {
            throw new RuntimeException("JSON not found: " + raw);
        }

        return raw.substring(start, end + 1);
    }
}
