package com.fastmark.domain.appointment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {

    // Busca por hash de cancelamento (acesso público do cliente)
    Optional<Appointment> findByCancelHash(String cancelHash);

    // Agendamentos de um profissional em uma data
    List<Appointment> findByProfessionalIdAndAppointmentDateAndStatusNot(
            UUID professionalId, LocalDate date, AppointmentStatus status);

    // Agendamentos do tenant em um período (para relatórios)
    @Query("""
        SELECT a FROM Appointment a
        WHERE a.tenant.id = :tenantId
          AND a.appointmentDate BETWEEN :start AND :end
        ORDER BY a.appointmentDate ASC, a.appointmentTime ASC
    """)
    List<Appointment> findByTenantAndPeriod(
            @Param("tenantId") UUID tenantId,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    // Histórico do cliente pelo telefone
    List<Appointment> findByTenantIdAndClientPhoneOrderByAppointmentDateDesc(
            UUID tenantId, String clientPhone);

    // Contagem por status no mês (para dashboard)
    @Query("""
        SELECT a.status, COUNT(a) FROM Appointment a
        WHERE a.tenant.id = :tenantId
          AND YEAR(a.appointmentDate) = :year
          AND MONTH(a.appointmentDate) = :month
        GROUP BY a.status
    """)
    List<Object[]> countByStatusForMonth(
            @Param("tenantId") UUID tenantId,
            @Param("year") int year,
            @Param("month") int month);
}
