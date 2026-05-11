package com.fastmark.domain.report;

import com.fastmark.domain.appointment.Appointment;
import com.fastmark.domain.appointment.AppointmentRepository;
import com.fastmark.domain.appointment.AppointmentStatus;
import com.fastmark.infra.security.OwnerContext;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/owner/reports")
@RequiredArgsConstructor
public class OwnerReportController {

    private final AppointmentRepository appointmentRepository;

    // Dashboard do dia
    @GetMapping("/dashboard/today")
    public ResponseEntity<Map<String, Object>> dashboardToday() {
        UUID tenantId = OwnerContext.currentTenantId();
        LocalDate today = LocalDate.now();

        List<Appointment> appointments =
                appointmentRepository.findByTenantAndPeriod(tenantId, today, today);

        long confirmed = appointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.CONFIRMED).count();
        long completed = appointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count();
        long cancelled = appointments.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.CANCELLED).count();

        BigDecimal revenue = appointments.stream()
                .filter(a -> a.getStatus() != AppointmentStatus.CANCELLED
                          && a.getStatus() != AppointmentStatus.NO_SHOW)
                .map(Appointment::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return ResponseEntity.ok(Map.of(
            "date", today,
            "total", appointments.size(),
            "confirmed", confirmed,
            "completed", completed,
            "cancelled", cancelled,
            "estimatedRevenue", revenue
        ));
    }

    // Relatório mensal
    @GetMapping("/monthly")
    public ResponseEntity<Map<String, Object>> monthlyReport(
            @RequestParam int year,
            @RequestParam int month) {

        UUID tenantId = OwnerContext.currentTenantId();
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());

        List<Appointment> appointments =
                appointmentRepository.findByTenantAndPeriod(tenantId, start, end);

        // Receita total (excluindo cancelados e no-show)
        BigDecimal totalRevenue = appointments.stream()
                .filter(a -> a.getStatus() != AppointmentStatus.CANCELLED
                          && a.getStatus() != AppointmentStatus.NO_SHOW)
                .map(Appointment::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Contagem por status
        Map<String, Long> byStatus = appointments.stream()
                .collect(Collectors.groupingBy(
                    a -> a.getStatus().name(),
                    Collectors.counting()
                ));

        // Serviços mais agendados
        Map<String, Long> topServices = appointments.stream()
                .flatMap(a -> a.getServices().stream())
                .collect(Collectors.groupingBy(
                    s -> s.getServiceName(),
                    Collectors.counting()
                ))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .collect(Collectors.toMap(
                    Map.Entry::getKey,
                    Map.Entry::getValue,
                    (e1, e2) -> e1,
                    java.util.LinkedHashMap::new
                ));

        // Agendamentos por dia
        Map<String, Long> byDay = appointments.stream()
                .collect(Collectors.groupingBy(
                    a -> a.getAppointmentDate().toString(),
                    Collectors.counting()
                ));

        return ResponseEntity.ok(Map.of(
            "period", Map.of("year", year, "month", month, "start", start, "end", end),
            "totalAppointments", appointments.size(),
            "totalRevenue", totalRevenue,
            "byStatus", byStatus,
            "topServices", topServices,
            "byDay", byDay
        ));
    }

    // Relatório por período customizado
    @GetMapping("/period")
    public ResponseEntity<Map<String, Object>> periodReport(
            @RequestParam String start,
            @RequestParam String end) {

        UUID tenantId = OwnerContext.currentTenantId();
        LocalDate startDate = LocalDate.parse(start);
        LocalDate endDate = LocalDate.parse(end);

        List<Appointment> appointments =
                appointmentRepository.findByTenantAndPeriod(tenantId, startDate, endDate);

        BigDecimal totalRevenue = appointments.stream()
                .filter(a -> a.getStatus() != AppointmentStatus.CANCELLED
                          && a.getStatus() != AppointmentStatus.NO_SHOW)
                .map(Appointment::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalClients = appointments.stream()
                .map(Appointment::getClientPhone)
                .distinct().count();

        return ResponseEntity.ok(Map.of(
            "period", Map.of("start", startDate, "end", endDate),
            "totalAppointments", appointments.size(),
            "uniqueClients", totalClients,
            "totalRevenue", totalRevenue
        ));
    }
}
