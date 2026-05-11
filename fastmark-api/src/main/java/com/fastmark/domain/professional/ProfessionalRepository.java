package com.fastmark.domain.professional;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ProfessionalRepository extends JpaRepository<Professional, UUID> {
    List<Professional> findByTenantIdAndActiveTrue(UUID tenantId);
    List<Professional> findByTenantId(UUID tenantId);
}
