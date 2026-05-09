package com.example.animed.entity.pet;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "breed",
        uniqueConstraints = @UniqueConstraint(name = "uk_breed_name_species", columnNames = {"name", "species_id"})
)
@Getter
@Setter
public class Breed {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long breedId;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "species_id", nullable = false)
    private Species species;

    @OneToMany(mappedBy = "breed", fetch = FetchType.LAZY)
    private List<Pet> pets =  new ArrayList<>();
}
