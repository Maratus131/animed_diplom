package com.example.animed.repository.service;

import com.example.animed.dto.bot.ServiceFeatureWeightDto;
import com.example.animed.entity.service.ServiceCatalog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceFeatureRepository extends JpaRepository<ServiceCatalog, Long> {

    @Query(value = """
        SELECT f.id AS featureId,
               f.code AS code,
               f.name AS name,
               sf.weight AS weight
        FROM service_feature sf
        JOIN feature f ON f.id = sf.feature_id
        WHERE sf.service_id = :serviceId
        ORDER BY sf.weight DESC, f.code ASC
    """, nativeQuery = true)
    List<ServiceFeatureWeightDto> findWeightsByServiceId(@Param("serviceId") Long serviceId);

    @Modifying
    @Query(value = "DELETE FROM service_feature WHERE service_id = :serviceId", nativeQuery = true)
    void deleteAllByServiceId(@Param("serviceId") Long serviceId);

    @Modifying
    @Query(value = """
        INSERT INTO service_feature(service_id, feature_id, weight)
        VALUES (:serviceId, :featureId, :weight)
        ON CONFLICT (service_id, feature_id)
        DO UPDATE SET weight = EXCLUDED.weight
    """, nativeQuery = true)
    void upsertWeight(
            @Param("serviceId") Long serviceId,
            @Param("featureId") Integer featureId,
            @Param("weight") Integer weight
    );
}

