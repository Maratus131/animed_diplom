package com.example.animed.repository.pet;

import com.example.animed.entity.pet.DiaryEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface DiaryEntryRepository extends JpaRepository<DiaryEntry, UUID> {
    @Query("SELECT d FROM DiaryEntry d WHERE d.pet.petId = :petId")
    List<DiaryEntry> findAllByPetId(@Param("petId") UUID petId);}
