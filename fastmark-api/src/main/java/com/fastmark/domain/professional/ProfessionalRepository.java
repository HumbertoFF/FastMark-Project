package com.fastmark.domain.professional;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProfessionalRepository extends JpaRepository<Professional, UUID> {
    List<Professional> findByTenantIdAndActiveTrue(UUID tenantId);
    List<Professional> findByTenantId(UUID tenantId);

    /**
     * Busca o profissional com lock pessimista de escrita.
     * Usado no fluxo de agendamento para serializar reservas concorrentes
     * para o mesmo profissional.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Professional p WHERE p.id = :id")
    Optional<Professional> findByIdForUpdate(@Param("id") UUID id);
}
