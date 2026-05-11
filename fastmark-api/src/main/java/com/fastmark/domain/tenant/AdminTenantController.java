package com.fastmark.domain.tenant;

import com.fastmark.domain.theme.Theme;
import com.fastmark.domain.theme.ThemeRepository;
import com.fastmark.domain.user.User;
import com.fastmark.domain.user.UserRepository;
import com.fastmark.domain.user.UserRole;
import com.fastmark.infra.exception.BusinessException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/admin/tenants")
@RequiredArgsConstructor
public class AdminTenantController {

    private final TenantRepository tenantRepository;
    private final ThemeRepository themeRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // ===== DTOs =====

    public record CreateTenantRequest(
        @NotBlank String slug,
        @NotBlank String name,
        String logoUrl,
        UUID themeId,
        String whatsappNumber,
        Boolean multiProfessional,
        Integer slotDurationMin,
        String address,
        String city
    ) {}

    public record CreateOwnerRequest(
        @NotBlank String name,
        @NotBlank String email,
        @NotBlank String password
    ) {}

    public record UpdateTenantRequest(
        String name,
        String logoUrl,
        UUID themeId,
        String whatsappNumber,
        Boolean multiProfessional,
        Integer slotDurationMin,
        String address,
        String city,
        Boolean active
    ) {}

    public record TenantResponse(
        UUID id,
        String slug,
        String name,
        String logoUrl,
        UUID themeId,
        String themeName,
        String whatsappNumber,
        Boolean multiProfessional,
        Integer slotDurationMin,
        String address,
        String city,
        Boolean active
    ) {
        static TenantResponse from(Tenant t) {
            return new TenantResponse(
                t.getId(), t.getSlug(), t.getName(), t.getLogoUrl(),
                t.getTheme() != null ? t.getTheme().getId() : null,
                t.getTheme() != null ? t.getTheme().getName() : null,
                t.getWhatsappNumber(), t.getMultiProfessional(),
                t.getSlotDurationMin(), t.getAddress(), t.getCity(), t.getActive()
            );
        }
    }

    // ===== ENDPOINTS =====

    @GetMapping
    public ResponseEntity<List<TenantResponse>> listAll() {
        return ResponseEntity.ok(
            tenantRepository.findAll().stream()
                .map(TenantResponse::from)
                .toList()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<TenantResponse> getById(@PathVariable UUID id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));
        return ResponseEntity.ok(TenantResponse.from(tenant));
    }

    @PostMapping
    public ResponseEntity<TenantResponse> create(@Valid @RequestBody CreateTenantRequest req) {
        if (tenantRepository.existsBySlug(req.slug())) {
            throw BusinessException.conflict("Slug já está em uso: " + req.slug());
        }

        Theme theme = null;
        if (req.themeId() != null) {
            theme = themeRepository.findById(req.themeId())
                    .orElseThrow(() -> BusinessException.notFound("Tema não encontrado"));
        }

        Tenant tenant = Tenant.builder()
                .slug(req.slug())
                .name(req.name())
                .logoUrl(req.logoUrl())
                .theme(theme)
                .whatsappNumber(req.whatsappNumber())
                .multiProfessional(req.multiProfessional() != null ? req.multiProfessional() : false)
                .slotDurationMin(req.slotDurationMin() != null ? req.slotDurationMin() : 30)
                .address(req.address())
                .city(req.city())
                .active(true)
                .build();

        return ResponseEntity.status(201).body(TenantResponse.from(tenantRepository.save(tenant)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TenantResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateTenantRequest req) {

        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));

        if (req.name() != null) tenant.setName(req.name());
        if (req.logoUrl() != null) tenant.setLogoUrl(req.logoUrl());
        if (req.whatsappNumber() != null) tenant.setWhatsappNumber(req.whatsappNumber());
        if (req.multiProfessional() != null) tenant.setMultiProfessional(req.multiProfessional());
        if (req.slotDurationMin() != null) tenant.setSlotDurationMin(req.slotDurationMin());
        if (req.address() != null) tenant.setAddress(req.address());
        if (req.city() != null) tenant.setCity(req.city());
        if (req.active() != null) tenant.setActive(req.active());

        if (req.themeId() != null) {
            Theme theme = themeRepository.findById(req.themeId())
                    .orElseThrow(() -> BusinessException.notFound("Tema não encontrado"));
            tenant.setTheme(theme);
        }

        return ResponseEntity.ok(TenantResponse.from(tenantRepository.save(tenant)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deactivate(@PathVariable UUID id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));
        tenant.setActive(false);
        tenantRepository.save(tenant);
        return ResponseEntity.noContent().build();
    }

    // Cria o usuário dono do estabelecimento
    @PostMapping("/{id}/owner")
    public ResponseEntity<?> createOwner(
            @PathVariable UUID id,
            @Valid @RequestBody CreateOwnerRequest req) {

        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));

        if (userRepository.existsByEmail(req.email())) {
            throw BusinessException.conflict("Email já cadastrado");
        }

        User owner = User.builder()
                .tenant(tenant)
                .name(req.name())
                .email(req.email())
                .passwordHash(passwordEncoder.encode(req.password()))
                .role(UserRole.OWNER)
                .active(true)
                .build();

        userRepository.save(owner);

        return ResponseEntity.status(201).body(
            java.util.Map.of(
                "message", "Usuário criado com sucesso",
                "email", owner.getEmail(),
                "tenantSlug", tenant.getSlug()
            )
        );
    }
}
