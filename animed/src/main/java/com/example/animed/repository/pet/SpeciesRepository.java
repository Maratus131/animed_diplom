package com.example.animed.repository.pet;

import com.example.animed.entity.pet.Species;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SpeciesRepository extends JpaRepository<Species, Long> {
    Optional<Species> findByNameIgnoreCase(String name);
}
