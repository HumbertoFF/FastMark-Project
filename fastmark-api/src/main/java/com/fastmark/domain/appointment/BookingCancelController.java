package com.fastmark.domain.appointment;

import com.fastmark.infra.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Map;

@RestController
@RequestMapping("/booking/cancel")
@RequiredArgsConstructor
public class BookingCancelController {

    private final AppointmentRepository appointmentRepository;

    // Cliente consulta o agendamento pelo hash
    @GetMapping("/{hash}")
    public ResponseEntity<Map<String, Object>> getByHash(@PathVariable String hash) {
        Appointment appointment = appointmentRepository.findByCancelHash(hash)
                .orElseThrow(() -> BusinessException.notFound("Agendamento não encontrado"));

        return ResponseEntity.ok(buildResponse(appointment));
    }

    // Cliente cancela o agendamento pelo hash
    @DeleteMapping("/{hash}")
    public ResponseEntity<Map<String, Object>> cancelByHash(@PathVariable String hash) {
        Appointment appointment = appointmentRepository.findByCancelHash(hash)
                .orElseThrow(() -> BusinessException.notFound("Agendamento não encontrado"));

        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw BusinessException.badRequest("Agendamento já está cancelado");
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw BusinessException.badRequest("Não é possível cancelar um agendamento já concluído");
        }

        // Não permite cancelar no mesmo dia com menos de 1 hora de antecedência
        if (appointment.getAppointmentDate().equals(LocalDate.now())) {
            LocalTime now = LocalTime.now();
            LocalTime appointmentTime = appointment.getAppointmentTime();
            if (now.plusHours(1).isAfter(appointmentTime)) {
                throw BusinessException.badRequest(
                    "Não é possível cancelar com menos de 1 hora de antecedência");
            }
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);

        return ResponseEntity.ok(Map.of(
            "message", "Agendamento cancelado com sucesso",
            "clientName", appointment.getClientName(),
            "appointmentDate", appointment.getAppointmentDate(),
            "appointmentTime", appointment.getAppointmentTime()
        ));
    }

    private Map<String, Object> buildResponse(Appointment a) {
        return Map.of(
            "id", a.getId(),
            "clientName", a.getClientName(),
            "clientPhone", a.getClientPhone(),
            "appointmentDate", a.getAppointmentDate(),
            "appointmentTime", a.getAppointmentTime(),
            "durationMin", a.getDurationMin(),
            "totalPrice", a.getTotalPrice(),
            "status", a.getStatus().name(),
            "services", a.getServices().stream()
                    .map(AppointmentService::getServiceName).toList(),
            "professionalName", a.getProfessional().getName()
        );
    }
}
