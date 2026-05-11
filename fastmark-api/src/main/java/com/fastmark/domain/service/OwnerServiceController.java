package com.fastmark.domain.service;

import com.fastmark.domain.tenant.Tenant;
import com.fastmark.infra.exception.BusinessException;
import com.fastmark.infra.security.OwnerContext;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/owner/services")
@RequiredArgsConstructor
public class OwnerServiceController {

    private final ServiceRepository serviceRepository;

    // ===== DTOs =====

    public record ServiceRequest(
        @NotBlank String name,
        String description,
        @NotNull @Positive BigDecimal price,
        @NotNull @Positive Integer durationMin,
        Integer displayOrder
    ) {}

    public record ServiceResponse(
        UUID id,
        String name,
        String description,
        BigDecimal price,
        Integer durationMin,
        Boolean active,
        Integer displayOrder
    ) {
        static ServiceResponse from(Service s) {
            return new ServiceResponse(
                s.getId(), s.getName(), s.getDescription(),
                s.getPrice(), s.getDurationMin(),
                s.getActive(), s.getDisplayOrder()
            );
        }
    }

    // ===== ENDPOINTS =====

    @GetMapping
    public ResponseEntity<List<ServiceResponse>> listAll() {
        UUID tenantId = OwnerContext.currentTenantId();
        return ResponseEntity.ok(
            serviceRepository.findByTenantIdOrderByDisplayOrderAsc(tenantId).stream()
                .map(ServiceResponse::from)
                .toList()
        );
    }

    @GetMapping("/active")
    public ResponseEntity<List<ServiceResponse>> listActive() {
        UUID tenantId = OwnerContext.currentTenantId();
        return ResponseEntity.ok(
            serviceRepository.findByTenantIdAndActiveTrueOrderByDisplayOrderAsc(tenantId).stream()
                .map(ServiceResponse::from)
                .toList()
        );
    }

    @PostMapping
    public ResponseEntity<ServiceResponse> create(@Valid @RequestBody ServiceRequest req) {
        Tenant tenant = OwnerContext.currentTenant();

        Service service = Service.builder()
                .tenant(tenant)
                .name(req.name())
                .description(req.description())
                .price(req.price())
                .durationMin(req.durationMin())
                .displayOrder(req.displayOrder() != null ? req.displayOrder() : 0)
                .active(true)
                .build();

        return ResponseEntity.status(201).body(ServiceResponse.from(serviceRepository.save(service)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ServiceResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody ServiceRequest req) {

        UUID tenantId = OwnerContext.currentTenantId();
        Service service = serviceRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Serviço não encontrado"));

        // Garante que o serviço pertence ao tenant do owner
        if (!service.getTenant().getId().equals(tenantId)) {
            throw BusinessException.forbidden("Acesso negado");
        }

        service.setName(req.name());
        service.setDescription(req.description());
        service.setPrice(req.price());
        service.setDurationMin(req.durationMin());
        if (req.displayOrder() != null) service.setDisplayOrder(req.displayOrder());

        return ResponseEntity.ok(ServiceResponse.from(serviceRepository.save(service)));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ServiceResponse> toggleActive(@PathVariable UUID id) {
        UUID tenantId = OwnerContext.currentTenantId();
        Service service = serviceRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Serviço não encontrado"));

        if (!service.getTenant().getId().equals(tenantId)) {
            throw BusinessException.forbidden("Acesso negado");
        }

        service.setActive(!service.getActive());
        return ResponseEntity.ok(ServiceResponse.from(serviceRepository.save(service)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        UUID tenantId = OwnerContext.currentTenantId();
        Service service = serviceRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Serviço não encontrado"));

        if (!service.getTenant().getId().equals(tenantId)) {
            throw BusinessException.forbidden("Acesso negado");
        }

        serviceRepository.delete(service);
        return ResponseEntity.noContent().build();
    }
}
