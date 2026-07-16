package com.example.animed.service.doctor;

import com.example.animed.TestData;
import com.example.animed.repository.doctor.SpecializationRepository;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class SpecializationServiceTest {
    @Test
    void getAllSpecializationsMapsEntitiesToDtos() {
        SpecializationRepository repository = mock(SpecializationRepository.class);
        when(repository.findAll()).thenReturn(List.of(
                TestData.specialization(1, "Терапевт"),
                TestData.specialization(2, "Хирург")
        ));

        var result = new SpecializationService(repository).getAllSpecializations();

        assertThat(result).extracting("name").containsExactly("Терапевт", "Хирург");
    }
}
