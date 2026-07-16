package com.example.animed.repository.feature;

import com.example.animed.entity.feature.Feature;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FeatureRepository extends JpaRepository<Feature, Integer> {
    Optional<Feature> findByCode(String code);

    List<Feature> findByCodeIn(List<String> codes);
}
