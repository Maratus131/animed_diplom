package com.example.animed.repository.service;

import com.example.animed.entity.service.ServiceCatalog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceCatalogRepository extends JpaRepository<ServiceCatalog, Long> {
    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    @Query(value = "SELECT s.* " +
            "FROM service_catalog s " +
            "JOIN service_feature sf ON sf.service_id = s.id " +
            "JOIN feature f ON f.id = sf.feature_id " +
            "WHERE f.code IN (:codes) " +
            "GROUP BY s.id " +
            "ORDER BY SUM(sf.weight) DESC",
            nativeQuery = true)
    List<ServiceCatalog> findBestByFeatureCodes(
            @Param("codes") List<String> codes
    );
}
