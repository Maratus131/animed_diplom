package com.example.animed.exception.service;

public class ServiceCatalogNotFoundException extends RuntimeException {
    public ServiceCatalogNotFoundException(Long serviceId) {
        super("Service not found: " + serviceId);
    }
}
