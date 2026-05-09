package com.example.animed.repository.pet;

import com.example.animed.entity.pet.Breed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BreedRepository extends JpaRepository<Breed, Long> {
    Optional<Breed> findByNameIgnoreCaseAndSpeciesSpeciesId(String name, Long speciesId);

    @Query(value = """
            select b from Breed b
            where b.species.speciesId = :speciesId
            order by b.name asc
        """)
    List<Breed> findAllBreedBySpeciesId(Long speciesId);
}
