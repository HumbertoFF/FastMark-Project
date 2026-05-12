package com.fastmark.domain.appointment;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

/**
 * DTO com os dados necessários para criar um agendamento.
 * Separado do record do controller para que a lógica de negócio
 * (AppointmentBookingService) não dependa da camada web.
 */
public record BookingRequest(
        String clientName,
        String clientPhone,
        LocalDate appointmentDate,
        LocalTime appointmentTime,
        UUID professionalId,
        List<UUID> serviceIds,
        String notes
) {}
