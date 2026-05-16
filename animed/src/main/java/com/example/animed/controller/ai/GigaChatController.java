package com.example.animed.controller.ai;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.ai.GigaChatMessageRequest;
import com.example.animed.dto.ai.GigaChatMessageResponse;
import com.example.animed.service.giga.GigaChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/gigachat")
@RequiredArgsConstructor
@ApiAccess(type = ApiAccessType.PUBLIC)
public class GigaChatController {

    private final GigaChatService gigaChatService;

    @GetMapping("/models")
    public ResponseEntity<List<String>> getAvailableModels() {
        return ResponseEntity.ok(gigaChatService.getAvailableModels());
    }

    @PostMapping("/message")
    public ResponseEntity<GigaChatMessageResponse> generateResponse(
            @Valid @RequestBody GigaChatMessageRequest request
    ) {
        String content = gigaChatService.generateResponse(request.message(), request.model());
        String usedModel = request.model() == null || request.model().isBlank()
                ? gigaChatService.getDefaultModel()
                : request.model();

        return ResponseEntity.ok(new GigaChatMessageResponse(content, usedModel));
    }
}
