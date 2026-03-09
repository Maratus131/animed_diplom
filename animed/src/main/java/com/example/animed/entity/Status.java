package com.example.animed.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Entity
@Getter
@Setter
public class Status {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int statusId;

    @Column(nullable = false)
    private String statusName;

    @OneToMany(mappedBy = "status")
    private List<Appointment> appointments;;
}
