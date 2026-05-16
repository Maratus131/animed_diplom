package com.example.animed;

import com.example.animed.entity.Gender;
import com.example.animed.entity.appointment.Appointment;
import com.example.animed.entity.appointment.AppointmentKind;
import com.example.animed.entity.appointment.AppointmentStatus;
import com.example.animed.entity.appointment.ManualAppointment;
import com.example.animed.entity.client.Client;
import com.example.animed.entity.doctor.Doctor;
import com.example.animed.entity.doctor.Specialization;
import com.example.animed.entity.pet.Breed;
import com.example.animed.entity.pet.Pet;
import com.example.animed.entity.pet.Species;
import com.example.animed.entity.service.ServiceCatalog;
import com.example.animed.entity.user.Role;
import com.example.animed.entity.user.User;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public final class TestData {
    private TestData() {
    }

    public static Role role(String name) {
        Role role = new Role();
        role.setName(name);
        return role;
    }

    public static User user(String login, String roleName) {
        User user = new User();
        user.setUserId(UUID.randomUUID());
        user.setLogin(login);
        user.setEmail(login + "@test.local");
        user.setPasswordHash("{noop}password");
        user.getRoles().add(role(roleName));
        return user;
    }

    public static Specialization specialization(int id, String name) {
        Specialization specialization = new Specialization();
        specialization.setId(id);
        specialization.setName(name);
        return specialization;
    }

    public static Doctor doctor() {
        Doctor doctor = new Doctor();
        doctor.setDoctorId(UUID.randomUUID());
        doctor.setFirstName("Иван");
        doctor.setLastName("Ветров");
        doctor.setSpecialization(specialization(1, "Терапевт"));
        return doctor;
    }

    public static Client client() {
        Client client = new Client();
        client.setClientId(UUID.randomUUID());
        client.setFirstName("Анна");
        client.setLastName("Соколова");
        client.setPhoneNumber("79990000000");
        return client;
    }

    public static Species species(long id, String name) {
        Species species = new Species();
        species.setSpeciesId(id);
        species.setName(name);
        return species;
    }

    public static Breed breed(long id, String name, Species species) {
        Breed breed = new Breed();
        breed.setBreedId(id);
        breed.setName(name);
        breed.setSpecies(species);
        return breed;
    }

    public static Pet pet(Client client) {
        Pet pet = new Pet();
        pet.setPetId(UUID.randomUUID());
        pet.setClient(client);
        pet.setName("Барсик");
        pet.setBirthday(LocalDate.now().minusYears(2));
        pet.setGender(Gender.MALE);
        pet.setWeight(4.2);
        pet.setSterilized(true);
        pet.setChipped(false);
        pet.setBreed(breed(1L, "Британская", species(1L, "Кошка")));
        return pet;
    }

    public static ServiceCatalog service(long id) {
        ServiceCatalog service = new ServiceCatalog();
        service.setId(id);
        service.setName("Осмотр");
        service.setDescription("Плановый осмотр");
        service.setPrice(BigDecimal.valueOf(1200));
        service.setDurationMinutes(30);
        return service;
    }

    public static Appointment appointment(Doctor doctor, Client client, Pet pet, ServiceCatalog service, LocalDateTime datetime) {
        Appointment appointment = new Appointment();
        appointment.setId(UUID.randomUUID());
        appointment.setPet(pet);
        appointment.setService(service);
        appointment.setVisitReason("Плановый визит");
        appointment.setStatus(AppointmentStatus.NEW);
        appointment.setKind(AppointmentKind.MANUAL);
        appointment.setCreatedAt(Timestamp.valueOf(datetime.minusDays(1)));

        ManualAppointment manual = new ManualAppointment();
        manual.setAppointment(appointment);
        manual.setDoctor(doctor);
        manual.setDatetime(Timestamp.valueOf(datetime));
        appointment.setManualAppointment(manual);

        client.getPets().add(pet);
        pet.setClient(client);
        service.getDoctors().add(doctor);
        doctor.getServices().add(service);
        return appointment;
    }
}
