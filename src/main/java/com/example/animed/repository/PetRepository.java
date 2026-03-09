package com.example.animed.repository;

import com.example.animed.dto.PetDtoResponse;
import com.example.animed.entity.Pet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PetRepository extends JpaRepository<Pet, UUID> {
    public List<PetDtoResponse> getAllPetByClientId(UUID clientId);
}
