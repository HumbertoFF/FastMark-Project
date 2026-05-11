package com.fastmark.domain.service;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ServiceRepository extends JpaRepository<Service, UUID> {
    List<Service> findByTenantIdAndActiveTrueOrderByDisplayOrderAsc(UUID tenantId);
    List<Service> findByTenantIdOrderByDisplayOrderAsc(UUID tenantId);
}
