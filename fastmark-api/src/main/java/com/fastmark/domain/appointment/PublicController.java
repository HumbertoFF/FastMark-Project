package com.fastmark.domain.appointment;

import com.fastmark.domain.professional.ProfessionalRepository;
import com.fastmark.domain.service.Service;
import com.fastmark.domain.service.ServiceRepository;
import com.fastmark.domain.tenant.Tenant;
import com.fastmark.domain.tenant.TenantRepository;
import com.fastmark.infra.exception.BusinessException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/public")
@RequiredArgsConstructor
@Slf4j
public class PublicController {

    private final TenantRepository tenantRepository;
    private final ServiceRepository serviceRepository;
    private final ProfessionalRepository professionalRepository;
    private final AvailabilityService availabilityService;
    private final AppointmentBookingService appointmentBookingService;

    // ===== DTOs =====

    public record CreateAppointmentRequest(
        @NotBlank String clientName,
        @NotBlank
        @Pattern(regexp = "^\\d{10,13}$", message = "Telefone deve conter entre 10 e 13 dígitos numéricos")
        String clientPhone,
        @NotNull LocalDate appointmentDate,
        @NotNull LocalTime appointmentTime,
        @NotNull UUID professionalId,
        @NotEmpty List<UUID> serviceIds,
        String notes
    ) {}

    // ===== ENDPOINTS =====

    @GetMapping("/{slug}")
    public ResponseEntity<Map<String, Object>> getEstablishment(@PathVariable String slug) {
        Tenant tenant = tenantRepository.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));

        List<Map<String, Object>> services = serviceRepository
                .findByTenantIdAndActiveTrueOrderByDisplayOrderAsc(tenant.getId())
                .stream()
                .map(s -> Map.<String, Object>of(
                    "id", s.getId(),
                    "name", s.getName(),
                    "description", s.getDescription() != null ? s.getDescription() : "",
                    "price", s.getPrice(),
                    "durationMin", s.getDurationMin()
                ))
                .toList();

        List<Map<String, Object>> professionals = professionalRepository
                .findByTenantIdAndActiveTrue(tenant.getId())
                .stream()
                .map(p -> Map.<String, Object>of(
                    "id", p.getId(),
                    "name", p.getName(),
                    "bio", p.getBio() != null ? p.getBio() : "",
                    "photoUrl", p.getPhotoUrl() != null ? p.getPhotoUrl() : ""
                ))
                .toList();

        Map<String, Object> theme = tenant.getTheme() != null
            ? Map.of(
                "primaryColor", tenant.getTheme().getPrimaryColor(),
                "secondaryColor", tenant.getTheme().getSecondaryColor(),
                "accentColor", tenant.getTheme().getAccentColor(),
                "bgColor", tenant.getTheme().getBgColor(),
                "textColor", tenant.getTheme().getTextColor()
              )
            : Map.of();

        Map<String, Object> response = new java.util.HashMap<>();
        response.put("name", tenant.getName());
        response.put("slug", tenant.getSlug());
        response.put("logoUrl", tenant.getLogoUrl() != null ? tenant.getLogoUrl() : "");
        response.put("city", tenant.getCity() != null ? tenant.getCity() : "");
        response.put("whatsappNumber", tenant.getWhatsappNumber() != null ? tenant.getWhatsappNumber() : "");
        response.put("businessHours", tenant.getBusinessHours());
        response.put("multiProfessional", tenant.getMultiProfessional());
        response.put("slotDurationMin", tenant.getSlotDurationMin());
        response.put("theme", theme);
        response.put("services", services);
        response.put("professionals", professionals);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{slug}/availability")
    public ResponseEntity<Map<String, Object>> getAvailability(
            @PathVariable String slug,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam UUID professionalId,
            @RequestParam List<UUID> serviceIds) {

        Tenant tenant = tenantRepository.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));

        List<Service> services = serviceRepository.findAllByIdInAndTenantId(serviceIds, tenant.getId());
        if (services.isEmpty()) {
            throw BusinessException.badRequest("Nenhum serviço válido selecionado");
        }

        int totalDuration = services.stream().mapToInt(Service::getDurationMin).sum();

        List<LocalTime> slots = availabilityService.getAvailableSlots(
                tenant, professionalId, date, totalDuration);

        log.debug("Disponibilidade consultada: tenant={}, professional={}, date={}, totalDuration={}min, slots={}",
                tenant.getSlug(), professionalId, date, totalDuration, slots.size());

        return ResponseEntity.ok(Map.of(
            "date", date,
            "professionalId", professionalId,
            "totalDurationMin", totalDuration,
            "availableSlots", slots
        ));
    }

    @PostMapping("/{slug}/appointments")
    public ResponseEntity<Map<String, Object>> createAppointment(
            @PathVariable String slug,
            @Valid @RequestBody CreateAppointmentRequest req) {

        Tenant tenant = tenantRepository.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));

        Appointment saved = appointmentBookingService.book(tenant, new BookingRequest(
                req.clientName(),
                req.clientPhone(),
                req.appointmentDate(),
                req.appointmentTime(),
                req.professionalId(),
                req.serviceIds(),
                req.notes()
        ));

        Map<String, Object> result = new java.util.HashMap<>();
        result.put("id", saved.getId());
        result.put("clientName", saved.getClientName());
        result.put("clientPhone", saved.getClientPhone());
        result.put("appointmentDate", saved.getAppointmentDate());
        result.put("appointmentTime", saved.getAppointmentTime());
        result.put("totalPrice", saved.getTotalPrice());
        result.put("status", saved.getStatus().name());
        result.put("services", saved.getServices().stream()
                .map(AppointmentService::getServiceName).toList());
        result.put("professionalName", saved.getProfessional().getName());
        result.put("cancelHash", saved.getCancelHash());
        result.put("message", "Agendamento realizado com sucesso!");

        return ResponseEntity.status(201).body(result);
    }
}
