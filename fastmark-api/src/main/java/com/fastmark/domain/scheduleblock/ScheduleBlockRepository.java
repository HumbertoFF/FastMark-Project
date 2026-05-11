package com.fastmark.domain.scheduleblock;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface ScheduleBlockRepository extends JpaRepository<ScheduleBlock, UUID> {

    // Bloqueios de um profissional em uma data específica
    @Query("""
        SELECT sb FROM ScheduleBlock sb
        WHERE sb.tenant.id = :tenantId
          AND sb.blockDate = :date
          AND (sb.professional.id = :professionalId OR sb.professional IS NULL)
    """)
    List<ScheduleBlock> findBlocksForProfessionalOnDate(
            @Param("tenantId") UUID tenantId,
            @Param("professionalId") UUID professionalId,
            @Param("date") LocalDate date);

    // Todos os bloqueios do tenant num intervalo (para exibir no calendário)
    List<ScheduleBlock> findByTenantIdAndBlockDateBetweenOrderByBlockDateAsc(
            UUID tenantId, LocalDate start, LocalDate end);
}
