package com.fastmark.domain.appointment;

import com.fastmark.domain.professional.Professional;
import com.fastmark.domain.professional.ProfessionalRepository;
import com.fastmark.domain.service.Service;
import com.fastmark.domain.service.ServiceRepository;
import com.fastmark.domain.tenant.Tenant;
import com.fastmark.domain.tenant.TenantRepository;
import com.fastmark.infra.exception.BusinessException;
import com.fastmark.shared.util.HashUtil;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/public")
@RequiredArgsConstructor
public class PublicController {

    private final TenantRepository tenantRepository;
    private final ServiceRepository serviceRepository;
    private final ProfessionalRepository professionalRepository;
    private final AppointmentRepository appointmentRepository;
    private final AvailabilityService availabilityService;

    // ===== DTOs =====

    public record CreateAppointmentRequest(
        @NotBlank String clientName,
        @NotBlank String clientPhone,
        @NotNull LocalDate appointmentDate,
        @NotNull LocalTime appointmentTime,
        @NotNull UUID professionalId,
        @NotEmpty List<UUID> serviceIds,
        String notes
    ) {}

    // ===== ENDPOINTS =====

    // Dados públicos do estabelecimento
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

        // Dados do tema se existir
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

    // Horários disponíveis para uma data
    @GetMapping("/{slug}/availability")
    public ResponseEntity<Map<String, Object>> getAvailability(
            @PathVariable String slug,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam UUID professionalId,
            @RequestParam List<UUID> serviceIds) {

        Tenant tenant = tenantRepository.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));


        // Calcula duração total dos serviços selecionados
        List<Service> services = serviceRepository.findAllById(serviceIds);
        if (services.isEmpty()) {
            throw BusinessException.badRequest("Nenhum serviço válido selecionado");
        }

        int totalDuration = services.stream()
                .mapToInt(Service::getDurationMin)
                .sum();

        List<LocalTime> slots = availabilityService.getAvailableSlots(
                tenant, professionalId, date, totalDuration);

        System.out.println("=== AVAILABILITY CONTROLLER ===");
        System.out.println("Tenant: " + tenant.getName());
        System.out.println("BusinessHours: " + tenant.getBusinessHours());
        System.out.println("SlotDuration: " + tenant.getSlotDurationMin());
        System.out.println("Services found: " + services.size());
        System.out.println("Total duration: " + totalDuration);

        return ResponseEntity.ok(Map.of(
            "date", date,
            "professionalId", professionalId,
            "totalDurationMin", totalDuration,
            "availableSlots", slots
        ));
    }

    // Cliente cria agendamento
    @PostMapping("/{slug}/appointments")
    public ResponseEntity<Map<String, Object>> createAppointment(
            @PathVariable String slug,
            @Valid @RequestBody CreateAppointmentRequest req) {

        Tenant tenant = tenantRepository.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));

        Professional professional = professionalRepository.findById(req.professionalId())
                .orElseThrow(() -> BusinessException.notFound("Profissional não encontrado"));

        if (!professional.getTenant().getId().equals(tenant.getId())) {
            throw BusinessException.badRequest("Profissional inválido");
        }

        List<Service> services = serviceRepository.findAllById(req.serviceIds());
        if (services.isEmpty()) {
            throw BusinessException.badRequest("Nenhum serviço válido selecionado");
        }

        int totalDuration = services.stream().mapToInt(Service::getDurationMin).sum();
        BigDecimal totalPrice = services.stream()
                .map(Service::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Verifica se o horário ainda está disponível
        List<LocalTime> available = availabilityService.getAvailableSlots(
                tenant, req.professionalId(), req.appointmentDate(), totalDuration);

        if (!available.contains(req.appointmentTime())) {
            throw BusinessException.conflict("Horário não disponível");
        }

        // Cria o agendamento
        Appointment appointment = Appointment.builder()
                .tenant(tenant)
                .professional(professional)
                .clientName(req.clientName())
                .clientPhone(req.clientPhone())
                .appointmentDate(req.appointmentDate())
                .appointmentTime(req.appointmentTime())
                .durationMin(totalDuration)
                .totalPrice(totalPrice)
                .status(AppointmentStatus.CONFIRMED)
                .notes(req.notes())
                .cancelHash(HashUtil.generateCancelHash())
                .whatsappSent(false)
                .build();

        // Adiciona os serviços com snapshot
        List<AppointmentService> appointmentServices = services.stream()
                .map(s -> AppointmentService.builder()
                        .appointment(appointment)
                        .service(s)
                        .serviceName(s.getName())
                        .priceSnapshot(s.getPrice())
                        .durationMin(s.getDurationMin())
                        .build())
                .toList();

        appointment.getServices().addAll(appointmentServices);
        Appointment saved = appointmentRepository.save(appointment);

        Map<String, Object> result = new java.util.HashMap<>();
        result.put("id", saved.getId());
        result.put("clientName", saved.getClientName());
        result.put("clientPhone", saved.getClientPhone());
        result.put("appointmentDate", saved.getAppointmentDate());
        result.put("appointmentTime", saved.getAppointmentTime());
        result.put("totalPrice", saved.getTotalPrice());
        result.put("status", saved.getStatus().name());
        result.put("services", services.stream().map(Service::getName).toList());
        result.put("professionalName", professional.getName());
        result.put("cancelHash", saved.getCancelHash());
        result.put("message", "Agendamento realizado com sucesso!");

        return ResponseEntity.status(201).body(result);
    }
}
