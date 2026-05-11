package com.fastmark.domain.tenant;

import com.fastmark.domain.theme.Theme;
import com.fastmark.domain.theme.ThemeRepository;
import com.fastmark.infra.exception.BusinessException;
import com.fastmark.infra.security.OwnerContext;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/owner/settings")
@RequiredArgsConstructor
public class OwnerSettingsController {

    private final TenantRepository tenantRepository;
    private final ThemeRepository themeRepository;

    // ===== DTOs =====

    public record UpdateSettingsRequest(
        String name,
        String logoUrl,
        String whatsappNumber,
        String address,
        String city,
        Integer slotDurationMin,
        UUID themeId,
        Map<String, Tenant.BusinessHourSlot> businessHours
    ) {}

    public record SettingsResponse(
        UUID id,
        String slug,
        String name,
        String logoUrl,
        String whatsappNumber,
        String address,
        String city,
        Integer slotDurationMin,
        Boolean multiProfessional,
        Map<String, Tenant.BusinessHourSlot> businessHours,
        UUID themeId,
        String themeName,
        String themePrimaryColor,
        String themeAccentColor,
        String themeBgColor,
        String themeTextColor
    ) {
        static SettingsResponse from(Tenant t) {
            return new SettingsResponse(
                t.getId(), t.getSlug(), t.getName(), t.getLogoUrl(),
                t.getWhatsappNumber(), t.getAddress(), t.getCity(),
                t.getSlotDurationMin(), t.getMultiProfessional(),
                t.getBusinessHours(),
                t.getTheme() != null ? t.getTheme().getId() : null,
                t.getTheme() != null ? t.getTheme().getName() : null,
                t.getTheme() != null ? t.getTheme().getPrimaryColor() : null,
                t.getTheme() != null ? t.getTheme().getAccentColor() : null,
                t.getTheme() != null ? t.getTheme().getBgColor() : null,
                t.getTheme() != null ? t.getTheme().getTextColor() : null
            );
        }
    }

    // ===== ENDPOINTS =====

    @GetMapping
    public ResponseEntity<SettingsResponse> getSettings() {
        Tenant tenant = OwnerContext.currentTenant();
        tenant = tenantRepository.findById(tenant.getId())
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));
        return ResponseEntity.ok(SettingsResponse.from(tenant));
    }

    @PutMapping
    public ResponseEntity<SettingsResponse> updateSettings(
            @RequestBody UpdateSettingsRequest req) {

        Tenant tenant = OwnerContext.currentTenant();
        tenant = tenantRepository.findById(tenant.getId())
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));

        if (req.name() != null) tenant.setName(req.name());
        if (req.logoUrl() != null) tenant.setLogoUrl(req.logoUrl());
        if (req.whatsappNumber() != null) tenant.setWhatsappNumber(req.whatsappNumber());
        if (req.address() != null) tenant.setAddress(req.address());
        if (req.city() != null) tenant.setCity(req.city());
        if (req.slotDurationMin() != null) tenant.setSlotDurationMin(req.slotDurationMin());
        if (req.businessHours() != null) tenant.setBusinessHours(req.businessHours());

        if (req.themeId() != null) {
            Theme theme = themeRepository.findById(req.themeId())
                    .orElseThrow(() -> BusinessException.notFound("Tema não encontrado"));
            tenant.setTheme(theme);
        }

        return ResponseEntity.ok(SettingsResponse.from(tenantRepository.save(tenant)));
    }

    // Retorna apenas os temas ativos para o owner escolher
    @GetMapping("/themes")
    public ResponseEntity<?> listThemes() {
        return ResponseEntity.ok(
            themeRepository.findByActiveTrue().stream()
                .map(t -> Map.of(
                    "id", t.getId(),
                    "name", t.getName(),
                    "category", t.getCategory(),
                    "primaryColor", t.getPrimaryColor(),
                    "accentColor", t.getAccentColor(),
                    "bgColor", t.getBgColor(),
                    "textColor", t.getTextColor()
                ))
                .toList()
        );
    }
}
