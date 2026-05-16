package com.example.animed.service.feature;

import com.example.animed.entity.feature.Feature;
import com.example.animed.repository.feature.FeatureRepository;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class FeatureServiceTest {
    @Test
    void buildCatalogJoinsFeatureCodeAndName() {
        FeatureRepository repository = mock(FeatureRepository.class);
        Feature first = feature("age", "Возраст");
        Feature second = feature("pain", "Боль");
        when(repository.findAll()).thenReturn(List.of(first, second));

        assertThat(new FeatureService(repository).buildCatalog())
                .isEqualTo("age - Возраст\npain - Боль");
    }

    private Feature feature(String code, String name) {
        Feature feature = new Feature();
        feature.setCode(code);
        feature.setName(name);
        return feature;
    }
}
