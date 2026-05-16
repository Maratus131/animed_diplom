package com.example.animed.service.bot;

import com.example.animed.dto.bot.FeatureUpsertRequest;
import com.example.animed.dto.bot.ServiceFeatureWeightDto;
import com.example.animed.dto.bot.ServiceFeatureWeightUpsertRequest;
import com.example.animed.entity.feature.Feature;
import com.example.animed.repository.feature.FeatureRepository;
import com.example.animed.repository.service.ServiceCatalogRepository;
import com.example.animed.repository.service.ServiceFeatureRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BotConfigServiceTest {
    @Mock
    FeatureRepository featureRepository;
    @Mock
    ServiceCatalogRepository serviceCatalogRepository;
    @Mock
    ServiceFeatureRepository serviceFeatureRepository;

    @InjectMocks
    BotConfigService service;

    @Test
    void getAllFeaturesReturnsSortedDtos() {
        Feature b = feature(2, "pain", "Боль");
        Feature a = feature(1, "age", "Возраст");
        when(featureRepository.findAll()).thenReturn(List.of(b, a));

        var result = service.getAllFeatures();

        assertThat(result).extracting("code").containsExactly("age", "pain");
    }

    @Test
    void createFeatureTrimsAndRejectsDuplicateCode() {
        when(featureRepository.findByCode("pain")).thenReturn(Optional.empty());
        when(featureRepository.save(any(Feature.class))).thenAnswer(invocation -> {
            Feature saved = invocation.getArgument(0);
            saved.setId(11);
            return saved;
        });

        var result = service.createFeature(new FeatureUpsertRequest(" pain ", " Боль "));

        assertThat(result.id()).isEqualTo(11);
        assertThat(result.code()).isEqualTo("pain");
        assertThat(result.name()).isEqualTo("Боль");

        when(featureRepository.findByCode("pain")).thenReturn(Optional.of(feature(11, "pain", "Боль")));
        assertThatThrownBy(() -> service.createFeature(new FeatureUpsertRequest("pain", "Дубль")))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void updateFeatureChangesExistingFeatureAndRejectsForeignDuplicateCode() {
        Feature current = feature(1, "age", "Возраст");
        when(featureRepository.findById(1)).thenReturn(Optional.of(current));
        when(featureRepository.findByCode("pain")).thenReturn(Optional.empty());
        when(featureRepository.save(current)).thenReturn(current);

        var result = service.updateFeature(1, new FeatureUpsertRequest(" pain ", " Боль "));

        assertThat(result.code()).isEqualTo("pain");
        assertThat(result.name()).isEqualTo("Боль");

        when(featureRepository.findByCode("other")).thenReturn(Optional.of(feature(2, "other", "Другая")));
        assertThatThrownBy(() -> service.updateFeature(1, new FeatureUpsertRequest("other", "Имя")))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void replaceServiceFeatureWeightsValidatesServiceAndUpsertsEachWeight() {
        when(serviceCatalogRepository.existsById(5L)).thenReturn(true);

        service.replaceServiceFeatureWeights(5L, List.of(
                new ServiceFeatureWeightUpsertRequest(1, 10),
                new ServiceFeatureWeightUpsertRequest(2, 20)
        ));

        verify(serviceFeatureRepository).deleteAllByServiceId(5L);
        verify(serviceFeatureRepository).upsertWeight(5L, 1, 10);
        verify(serviceFeatureRepository).upsertWeight(5L, 2, 20);
    }

    @Test
    void deleteFeatureIgnoresMissingFeatureAndWeightsRequireExistingService() {
        when(featureRepository.existsById(404)).thenReturn(false);
        service.deleteFeature(404);
        verify(featureRepository, never()).deleteById(404);

        when(serviceCatalogRepository.existsById(5L)).thenReturn(false);
        assertThatThrownBy(() -> service.getServiceFeatureWeights(5L))
                .isInstanceOf(IllegalArgumentException.class);

        when(serviceCatalogRepository.existsById(6L)).thenReturn(true);
        when(serviceFeatureRepository.findWeightsByServiceId(6L))
                .thenReturn(List.of(new ServiceFeatureWeightDto(1, "age", "Возраст", 3)));
        assertThat(service.getServiceFeatureWeights(6L)).hasSize(1);
    }

    private Feature feature(int id, String code, String name) {
        Feature feature = new Feature();
        feature.setId(id);
        feature.setCode(code);
        feature.setName(name);
        return feature;
    }
}
