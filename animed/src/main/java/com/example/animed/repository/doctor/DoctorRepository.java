package com.example.animed.repository.doctor;

import com.example.animed.entity.doctor.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, UUID> {
    @Query("select distinct d from Doctor d join d.services service where service.id = :serviceId")
    List<Doctor> findAllByServiceId(@Param("serviceId") Long serviceId);
}
