package com.example.animed.controller.admin;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.prompt.PromptContentDto;
import com.example.animed.dto.prompt.PromptFileDto;
import com.example.animed.dto.prompt.UpdatePromptRequest;
import com.example.animed.service.prompt.PromptService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/admin/prompts")
@RequiredArgsConstructor
@ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
public class AdminPromptsController {

    private final PromptService promptService;

    @GetMapping
    public ResponseEntity<List<PromptFileDto>> listPrompts() {
        List<String> names = listClasspathPromptNames();
        List<PromptFileDto> result = names.stream()
                .map(name -> new PromptFileDto(name, promptService.loadOverride(name) != null))
                .toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{name}")
    public ResponseEntity<PromptContentDto> getPrompt(@PathVariable String name) {
        String override = promptService.loadOverride(name);
        if (override != null) {
            return ResponseEntity.ok(new PromptContentDto(name, override, true));
        }

        String content = promptService.load(name);
        return ResponseEntity.ok(new PromptContentDto(name, content, false));
    }

    @PutMapping("/{name}")
    public ResponseEntity<PromptContentDto> updatePrompt(
            @PathVariable String name,
            @Valid @RequestBody UpdatePromptRequest request
    ) {
        promptService.saveOverride(name, request.content());
        return ResponseEntity.ok(new PromptContentDto(name, request.content(), true));
    }

    private List<String> listClasspathPromptNames() {
        try {
            PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
            Resource[] resources = resolver.getResources("classpath*:prompts/*.txt");
            if (resources == null || resources.length == 0) {
                resources = resolver.getResources("classpath*:/prompts/*.txt");
            }
            Set<String> names = new TreeSet<>();
            for (Resource resource : resources) {
                String filename = resource.getFilename();
                if (filename != null && filename.endsWith(".txt")) {
                    names.add(filename);
                }
            }
            return new ArrayList<>(names);
        } catch (Exception e) {
            throw new RuntimeException("Не удалось получить список промптов", e);
        }
    }
}
