package com.fastmark.domain.professional;

import com.fastmark.domain.tenant.Tenant;
import com.fastmark.infra.exception.BusinessException;
import com.fastmark.infra.security.OwnerContext;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/owner/professionals")
@RequiredArgsConstructor
public class OwnerProfessionalController {

    private final ProfessionalRepository professionalRepository;

    // ===== DTOs =====

    public record ProfessionalRequest(
        @NotBlank String name,
        String photoUrl,
        String bio
    ) {}

    public record ProfessionalResponse(
        UUID id,
        String name,
        String photoUrl,
        String bio,
        Boolean active
    ) {
        static ProfessionalResponse from(Professional p) {
            return new ProfessionalResponse(
                p.getId(), p.getName(), p.getPhotoUrl(), p.getBio(), p.getActive()
            );
        }
    }

    // ===== ENDPOINTS =====

    @GetMapping
    public ResponseEntity<List<ProfessionalResponse>> listAll() {
        UUID tenantId = OwnerContext.currentTenantId();
        return ResponseEntity.ok(
            professionalRepository.findByTenantId(tenantId).stream()
                .map(ProfessionalResponse::from)
                .toList()
        );
    }

    @PostMapping
    public ResponseEntity<ProfessionalResponse> create(@Valid @RequestBody ProfessionalRequest req) {
        Tenant tenant = OwnerContext.currentTenant();

        Professional professional = Professional.builder()
                .tenant(tenant)
                .name(req.name())
                .photoUrl(req.photoUrl())
                .bio(req.bio())
                .active(true)
                .build();

        return ResponseEntity.status(201)
                .body(ProfessionalResponse.from(professionalRepository.save(professional)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProfessionalResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody ProfessionalRequest req) {

        UUID tenantId = OwnerContext.currentTenantId();
        Professional professional = professionalRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Profissional não encontrado"));

        if (!professional.getTenant().getId().equals(tenantId)) {
            throw BusinessException.forbidden("Acesso negado");
        }

        professional.setName(req.name());
        professional.setPhotoUrl(req.photoUrl());
        professional.setBio(req.bio());

        return ResponseEntity.ok(ProfessionalResponse.from(professionalRepository.save(professional)));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ProfessionalResponse> toggleActive(@PathVariable UUID id) {
        UUID tenantId = OwnerContext.currentTenantId();
        Professional professional = professionalRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Profissional não encontrado"));

        if (!professional.getTenant().getId().equals(tenantId)) {
            throw BusinessException.forbidden("Acesso negado");
        }

        professional.setActive(!professional.getActive());
        return ResponseEntity.ok(ProfessionalResponse.from(professionalRepository.save(professional)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        UUID tenantId = OwnerContext.currentTenantId();
        Professional professional = professionalRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Profissional não encontrado"));

        if (!professional.getTenant().getId().equals(tenantId)) {
            throw BusinessException.forbidden("Acesso negado");
        }

        professionalRepository.delete(professional);
        return ResponseEntity.noContent().build();
    }
}
