package com.fastmark.domain.appointment;

import com.fastmark.domain.professional.Professional;
import com.fastmark.domain.professional.ProfessionalRepository;
import com.fastmark.domain.scheduleblock.BlockType;
import com.fastmark.domain.scheduleblock.ScheduleBlock;
import com.fastmark.domain.scheduleblock.ScheduleBlockRepository;
import com.fastmark.domain.service.ServiceRepository;
import com.fastmark.domain.tenant.Tenant;
import com.fastmark.infra.exception.BusinessException;
import com.fastmark.infra.security.OwnerContext;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/owner/appointments")
@RequiredArgsConstructor
public class OwnerAppointmentController {

    private final AppointmentRepository appointmentRepository;
    private final ProfessionalRepository professionalRepository;
    private final ServiceRepository serviceRepository;
    private final ScheduleBlockRepository scheduleBlockRepository;

    // ===== DTOs =====

    public record AppointmentResponse(
        UUID id,
        String clientName,
        String clientPhone,
        LocalDate appointmentDate,
        LocalTime appointmentTime,
        Integer durationMin,
        BigDecimal totalPrice,
        String status,
        String notes,
        String professionalName,
        List<String> serviceNames
        // cancelHash removido intencionalmente — use GET /owner/appointments/{id}/cancel-link
    ) {
        static AppointmentResponse from(Appointment a) {
            return new AppointmentResponse(
                a.getId(), a.getClientName(), a.getClientPhone(),
                a.getAppointmentDate(), a.getAppointmentTime(),
                a.getDurationMin(), a.getTotalPrice(),
                a.getStatus().name(), a.getNotes(),
                a.getProfessional().getName(),
                a.getServices().stream().map(AppointmentService::getServiceName).toList()
            );
        }
    }

    /**
     * Retorna o link de cancelamento de um agendamento específico.
     * Endpoint separado para evitar expor o cancelHash em listagens gerais.
     */
    public record CancelLinkResponse(UUID appointmentId, String cancelHash) {}

    public record UpdateStatusRequest(
        @NotNull AppointmentStatus status
    ) {}

    public record BlockRequest(
        @NotNull LocalDate blockDate,
        LocalTime startTime,
        LocalTime endTime,
        UUID professionalId,
        String blockType,
        String reason
    ) {}

    /**
     * DTO para retorno de bloqueios de agenda.
     * Evita serializar a entidade JPA diretamente (lazy-loading, dados desnecessários).
     */
    public record ScheduleBlockResponse(
        UUID id,
        LocalDate blockDate,
        LocalTime startTime,
        LocalTime endTime,
        String blockType,
        String reason,
        UUID professionalId,
        String professionalName
    ) {
        static ScheduleBlockResponse from(ScheduleBlock b) {
            return new ScheduleBlockResponse(
                b.getId(),
                b.getBlockDate(),
                b.getStartTime(),
                b.getEndTime(),
                b.getBlockType().name(),
                b.getReason(),
                b.getProfessional() != null ? b.getProfessional().getId() : null,
                b.getProfessional() != null ? b.getProfessional().getName() : null
            );
        }
    }

    // ===== ENDPOINTS DE AGENDAMENTOS =====

    @GetMapping
    public ResponseEntity<List<AppointmentResponse>> listByPeriod(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {

        UUID tenantId = OwnerContext.currentTenantId();
        return ResponseEntity.ok(
            appointmentRepository.findByTenantAndPeriod(tenantId, start, end).stream()
                .map(AppointmentResponse::from)
                .toList()
        );
    }

    @GetMapping("/today")
    public ResponseEntity<List<AppointmentResponse>> listToday() {
        UUID tenantId = OwnerContext.currentTenantId();
        LocalDate today = LocalDate.now();
        return ResponseEntity.ok(
            appointmentRepository.findByTenantAndPeriod(tenantId, today, today).stream()
                .map(AppointmentResponse::from)
                .toList()
        );
    }

    @GetMapping("/client/{phone}")
    public ResponseEntity<List<AppointmentResponse>> listByClient(@PathVariable String phone) {
        UUID tenantId = OwnerContext.currentTenantId();
        return ResponseEntity.ok(
            appointmentRepository
                .findByTenantIdAndClientPhoneOrderByAppointmentDateDesc(tenantId, phone).stream()
                .map(AppointmentResponse::from)
                .toList()
        );
    }

    /**
     * Retorna o link de cancelamento de um agendamento específico.
     * Separado da listagem para não expor o cancelHash desnecessariamente.
     */
    @GetMapping("/{id}/cancel-link")
    public ResponseEntity<CancelLinkResponse> getCancelLink(@PathVariable UUID id) {
        UUID tenantId = OwnerContext.currentTenantId();
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Agendamento não encontrado"));

        if (!appointment.getTenant().getId().equals(tenantId)) {
            throw BusinessException.forbidden("Acesso negado");
        }

        return ResponseEntity.ok(new CancelLinkResponse(appointment.getId(), appointment.getCancelHash()));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<AppointmentResponse> updateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateStatusRequest req) {

        UUID tenantId = OwnerContext.currentTenantId();
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Agendamento não encontrado"));

        if (!appointment.getTenant().getId().equals(tenantId)) {
            throw BusinessException.forbidden("Acesso negado");
        }

        appointment.setStatus(req.status());
        return ResponseEntity.ok(AppointmentResponse.from(appointmentRepository.save(appointment)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancel(@PathVariable UUID id) {
        UUID tenantId = OwnerContext.currentTenantId();
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Agendamento não encontrado"));

        if (!appointment.getTenant().getId().equals(tenantId)) {
            throw BusinessException.forbidden("Acesso negado");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);
        return ResponseEntity.noContent().build();
    }

    // ===== BLOQUEIOS DE AGENDA =====

    @GetMapping("/blocks")
    public ResponseEntity<List<ScheduleBlockResponse>> listBlocks(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {

        UUID tenantId = OwnerContext.currentTenantId();
        return ResponseEntity.ok(
            scheduleBlockRepository
                .findByTenantIdAndBlockDateBetweenOrderByBlockDateAsc(tenantId, start, end)
                .stream()
                .map(ScheduleBlockResponse::from)
                .toList()
        );
    }

    @PostMapping("/blocks")
    public ResponseEntity<ScheduleBlockResponse> createBlock(@Valid @RequestBody BlockRequest req) {
        Tenant tenant = OwnerContext.currentTenant();

        Professional professional = null;
        if (req.professionalId() != null) {
            professional = professionalRepository.findById(req.professionalId())
                    .orElseThrow(() -> BusinessException.notFound("Profissional não encontrado"));
        }

        BlockType blockType = BlockType.OTHER;
        if (req.blockType() != null) {
            try { blockType = BlockType.valueOf(req.blockType()); }
            catch (IllegalArgumentException ignored) {}
        }

        ScheduleBlock block = ScheduleBlock.builder()
                .tenant(tenant)
                .professional(professional)
                .blockDate(req.blockDate())
                .startTime(req.startTime())
                .endTime(req.endTime())
                .blockType(blockType)
                .reason(req.reason())
                .build();

        return ResponseEntity.status(201).body(ScheduleBlockResponse.from(scheduleBlockRepository.save(block)));
    }

    @DeleteMapping("/blocks/{id}")
    public ResponseEntity<Void> deleteBlock(@PathVariable UUID id) {
        UUID tenantId = OwnerContext.currentTenantId();
        ScheduleBlock block = scheduleBlockRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Bloqueio não encontrado"));

        if (!block.getTenant().getId().equals(tenantId)) {
            throw BusinessException.forbidden("Acesso negado");
        }

        scheduleBlockRepository.delete(block);
        return ResponseEntity.noContent().build();
    }
}
