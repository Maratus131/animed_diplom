package com.example.animed.configuration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.prompts")
public record PromptsProperties(
        String overridesDir
) {
}

