package com.fastmark.domain.service;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ServiceRepository extends JpaRepository<Service, UUID> {
    List<Service> findByTenantIdAndActiveTrueOrderByDisplayOrderAsc(UUID tenantId);
    List<Service> findByTenantIdOrderByDisplayOrderAsc(UUID tenantId);

    /**
     * Busca serviços por IDs garantindo que pertencem ao tenant informado e estão ativos.
     * Previne que um cliente envie IDs de serviços de outro estabelecimento.
     */
    @Query("SELECT s FROM Service s WHERE s.id IN :ids AND s.tenant.id = :tenantId AND s.active = true")
    List<Service> findAllByIdInAndTenantId(@Param("ids") List<UUID> ids, @Param("tenantId") UUID tenantId);
}
