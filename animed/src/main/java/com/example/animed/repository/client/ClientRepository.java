package com.example.animed.repository.client;

import com.example.animed.entity.client.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ClientRepository extends JpaRepository<Client, UUID> {
    boolean existsByPhoneNumber(String phoneNumber);

    @Query(
            value = """
                    SELECT p.client FROM Pet p
                    WHERE p.petId = :petId
                    """
    )
    Client findClientByPetId(@Param("petId") UUID petId);

    Optional<Client> findByUser_UserId(UUID userId);
}
