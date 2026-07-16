package com.example.animed.service.prompt;

import com.example.animed.configuration.PromptsProperties;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Path;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PromptServiceTest {
    @TempDir
    Path tempDir;

    @Test
    void saveLoadAndApplyOverride() {
        PromptService service = new PromptService(new PromptsProperties(tempDir.toString()));

        service.saveOverride("intent.txt", "Привет, {{name}}");

        assertThat(service.loadOverride("intent.txt")).isEqualTo("Привет, {{name}}");
        assertThat(service.load("intent.txt")).isEqualTo("Привет, {{name}}");
        assertThat(service.apply("{{a}} + {{b}}", Map.of("a", "1", "b", "2"))).isEqualTo("1 + 2");
    }

    @Test
    void rejectsUnsafePromptNames() {
        PromptService service = new PromptService(new PromptsProperties(tempDir.toString()));

        assertThatThrownBy(() -> service.load("../secret.txt")).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> service.load("secret.md")).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> service.load(" ")).isInstanceOf(IllegalArgumentException.class);
    }
}
