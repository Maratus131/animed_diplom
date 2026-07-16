package com.example.animed.service.service;

import com.example.animed.TestData;
import com.example.animed.dto.service.ServiceCatalogUpsertRequest;
import com.example.animed.entity.service.ServiceCatalog;
import com.example.animed.exception.doctor.DoctorNotFoundException;
import com.example.animed.exception.service.ServiceCatalogNotFoundException;
import com.example.animed.repository.doctor.DoctorRepository;
import com.example.animed.repository.service.ServiceCatalogRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ServiceCatalogServiceTest {
    @Mock
    ServiceCatalogRepository serviceRepository;
    @Mock
    DoctorRepository doctorRepository;

    @InjectMocks
    ServiceCatalogService service;

    @Test
    void createServiceTrimsFieldsAndLinksDoctors() {
        var doctor = TestData.doctor();
        var request = request(" Осмотр ", List.of(doctor.getDoctorId()));
        when(serviceRepository.existsByNameIgnoreCase("Осмотр")).thenReturn(false);
        when(doctorRepository.findAllById(List.of(doctor.getDoctorId()))).thenReturn(List.of(doctor));
        when(serviceRepository.save(any(ServiceCatalog.class))).thenAnswer(invocation -> {
            ServiceCatalog saved = invocation.getArgument(0);
            saved.setId(10L);
            return saved;
        });

        var result = service.createService(request);

        assertThat(result.id()).isEqualTo(10L);
        assertThat(result.name()).isEqualTo("Осмотр");
        assertThat(result.doctorIds()).containsExactly(doctor.getDoctorId());
    }

    @Test
    void updateServiceRejectsDuplicateNameAndMissingDoctor() {
        ServiceCatalog existing = TestData.service(1L);
        var doctorId = UUID.randomUUID();
        when(serviceRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(serviceRepository.existsByNameIgnoreCaseAndIdNot("Осмотр", 1L)).thenReturn(true);

        assertThatThrownBy(() -> service.updateService(1L, request("Осмотр", List.of(doctorId))))
                .isInstanceOf(IllegalArgumentException.class);

        when(serviceRepository.existsByNameIgnoreCaseAndIdNot("Новая", 1L)).thenReturn(false);
        when(doctorRepository.findAllById(List.of(doctorId))).thenReturn(List.of());
        assertThatThrownBy(() -> service.updateService(1L, request("Новая", List.of(doctorId))))
                .isInstanceOf(DoctorNotFoundException.class);
    }

    @Test
    void getServiceEntityByIdThrowsWhenMissing() {
        when(serviceRepository.findById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getServiceEntityById(404L))
                .isInstanceOf(ServiceCatalogNotFoundException.class);
    }

    private ServiceCatalogUpsertRequest request(String name, List<UUID> doctorIds) {
        return new ServiceCatalogUpsertRequest(name, " Описание ", BigDecimal.TEN, 30, doctorIds);
    }
}
