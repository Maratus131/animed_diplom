package com.example.animed.controller.admin;

import com.example.animed.configuration.ApiAccess;
import com.example.animed.configuration.ApiAccessType;
import com.example.animed.dto.bot.FeatureDto;
import com.example.animed.dto.bot.FeatureUpsertRequest;
import com.example.animed.dto.bot.ServiceFeatureWeightDto;
import com.example.animed.dto.bot.ServiceFeatureWeightUpsertRequest;
import com.example.animed.service.bot.BotConfigService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/bot")
@RequiredArgsConstructor
@ApiAccess(type = ApiAccessType.ROLES, roles = "ADMIN")
public class AdminBotController {

    private final BotConfigService botConfigService;

    @GetMapping("/features")
    public ResponseEntity<List<FeatureDto>> getAllFeatures() {
        return ResponseEntity.ok(botConfigService.getAllFeatures());
    }

    @PostMapping("/features")
    public ResponseEntity<FeatureDto> createFeature(@Valid @RequestBody FeatureUpsertRequest request) {
        return ResponseEntity.ok(botConfigService.createFeature(request));
    }

    @PutMapping("/features/{featureId}")
    public ResponseEntity<FeatureDto> updateFeature(
            @PathVariable Integer featureId,
            @Valid @RequestBody FeatureUpsertRequest request
    ) {
        return ResponseEntity.ok(botConfigService.updateFeature(featureId, request));
    }

    @DeleteMapping("/features/{featureId}")
    public ResponseEntity<Void> deleteFeature(@PathVariable Integer featureId) {
        botConfigService.deleteFeature(featureId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/services/{serviceId}/features")
    public ResponseEntity<List<ServiceFeatureWeightDto>> getServiceFeatureWeights(@PathVariable Long serviceId) {
        return ResponseEntity.ok(botConfigService.getServiceFeatureWeights(serviceId));
    }

    @PutMapping("/services/{serviceId}/features")
    public ResponseEntity<Void> replaceServiceFeatureWeights(
            @PathVariable Long serviceId,
            @Valid @RequestBody List<ServiceFeatureWeightUpsertRequest> weights
    ) {
        botConfigService.replaceServiceFeatureWeights(serviceId, weights);
        return ResponseEntity.noContent().build();
    }
}
