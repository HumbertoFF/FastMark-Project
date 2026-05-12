package com.fastmark.domain.appointment;

import com.fastmark.domain.professional.Professional;
import com.fastmark.domain.professional.ProfessionalRepository;
import com.fastmark.domain.service.Service;
import com.fastmark.domain.service.ServiceRepository;
import com.fastmark.domain.tenant.Tenant;
import com.fastmark.infra.exception.BusinessException;
import com.fastmark.shared.util.HashUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;

/**
 * Serviço responsável pela criação de agendamentos.
 *
 * O método {@link #book} é marcado com {@code @Transactional} e adquire um
 * lock pessimista (SELECT FOR UPDATE) sobre o registro do profissional antes de
 * verificar a disponibilidade. Isso serializa reservas concorrentes para o mesmo
 * profissional, eliminando a race condition onde dois clientes poderiam agendar
 * o mesmo horário simultaneamente.
 */
@org.springframework.stereotype.Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentBookingService {

    private final AppointmentRepository appointmentRepository;
    private final ProfessionalRepository professionalRepository;
    private final ServiceRepository serviceRepository;
    private final AvailabilityService availabilityService;

    @Transactional
    public Appointment book(Tenant tenant, BookingRequest req) {

        // Adquire lock pessimista sobre o profissional para serializar agendamentos concorrentes.
        // Enquanto esta transação não terminar, qualquer outra tentativa de agendar com
        // o mesmo profissional ficará bloqueada nesta linha.
        Professional professional = professionalRepository.findByIdForUpdate(req.professionalId())
                .orElseThrow(() -> BusinessException.notFound("Profissional não encontrado"));

        if (!professional.getTenant().getId().equals(tenant.getId())) {
            throw BusinessException.badRequest("Profissional inválido para este estabelecimento");
        }

        // Busca serviços filtrando por tenant — impede que o cliente envie IDs de
        // serviços de outro estabelecimento (isolamento multi-tenant).
        List<Service> services = serviceRepository
                .findAllByIdInAndTenantId(req.serviceIds(), tenant.getId());

        if (services.isEmpty()) {
            throw BusinessException.badRequest("Nenhum serviço válido selecionado");
        }

        int totalDuration = services.stream().mapToInt(Service::getDurationMin).sum();
        BigDecimal totalPrice = services.stream()
                .map(Service::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Verifica disponibilidade dentro da transação com lock já adquirido.
        // Qualquer agendamento concorrente que tente o mesmo horário estará bloqueado.
        List<LocalTime> available = availabilityService.getAvailableSlots(
                tenant, req.professionalId(), req.appointmentDate(), totalDuration);

        if (!available.contains(req.appointmentTime())) {
            throw BusinessException.conflict("Horário não disponível. Por favor, escolha outro horário.");
        }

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

        log.info("Agendamento criado: id={}, tenant={}, professional={}, date={}, time={}",
                saved.getId(), tenant.getSlug(), professional.getName(),
                saved.getAppointmentDate(), saved.getAppointmentTime());

        return saved;
    }
}
