package com.fastmark.domain.appointment;

import com.fastmark.domain.scheduleblock.ScheduleBlock;
import com.fastmark.domain.scheduleblock.ScheduleBlockRepository;
import com.fastmark.domain.tenant.Tenant;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class AvailabilityService {

    private final AppointmentRepository appointmentRepository;
    private final ScheduleBlockRepository scheduleBlockRepository;

    // Mapeamento de DayOfWeek para chave do businessHours
    private static final java.util.Map<DayOfWeek, String> DAY_KEYS = java.util.Map.of(
        DayOfWeek.MONDAY,    "MON",
        DayOfWeek.TUESDAY,   "TUE",
        DayOfWeek.WEDNESDAY, "WED",
        DayOfWeek.THURSDAY,  "THU",
        DayOfWeek.FRIDAY,    "FRI",
        DayOfWeek.SATURDAY,  "SAT",
        DayOfWeek.SUNDAY,    "SUN"
    );

    public List<LocalTime> getAvailableSlots(
            Tenant tenant,
            UUID professionalId,
            LocalDate date,
            int totalDurationMin) {

        // 1. Verifica se o dia está habilitado no businessHours
        String dayKey = DAY_KEYS.get(date.getDayOfWeek());
        var businessHours = tenant.getBusinessHours();

        if (businessHours == null || !businessHours.containsKey(dayKey)) {
            return List.of();
        }

        var dayHours = businessHours.get(dayKey);
        if (dayHours == null || !Boolean.TRUE.equals(dayHours.getEnabled())) {
            return List.of();
        }


        LocalTime open  = LocalTime.parse(dayHours.getOpen());
        LocalTime close = LocalTime.parse(dayHours.getClose());
        int slotMin     = tenant.getSlotDurationMin();

        // 2. Busca agendamentos confirmados do profissional nesse dia
        List<Appointment> existing = appointmentRepository
                .findByProfessionalIdAndAppointmentDateAndStatusNot(
                        professionalId, date, AppointmentStatus.CANCELLED);

        // 3. Busca bloqueios do profissional nesse dia
        List<ScheduleBlock> blocks = scheduleBlockRepository
                .findBlocksForProfessionalOnDate(tenant.getId(), professionalId, date);

        // 4. Verifica se o dia inteiro está bloqueado
        boolean fullDayBlocked = blocks.stream()
                .anyMatch(b -> b.getStartTime() == null && b.getEndTime() == null);
        if (fullDayBlocked) return List.of();

        // 5. Se for hoje, avança o início para o próximo slot futuro
        LocalTime current = open;
        if (date.isEqual(LocalDate.now())) {
            LocalTime now = LocalTime.now();
            while (!current.isAfter(now)) {
                current = current.plusMinutes(slotMin);
            }
            if (current.plusMinutes(totalDurationMin).isAfter(close)) {
                log.debug("Sem slots futuros disponíveis para hoje (profissional={}, date={})",
                        professionalId, date);
                return List.of();
            }
        }

        // 6. Gera os slots disponíveis
        List<LocalTime> available = new ArrayList<>();

        while (!current.plusMinutes(totalDurationMin).isAfter(close)) {
            LocalTime slotEnd = current.plusMinutes(totalDurationMin);
            final LocalTime slotStart = current;

            // Verifica conflito com agendamentos existentes
            boolean hasAppointmentConflict = existing.stream().anyMatch(a -> {
                LocalTime aStart = a.getAppointmentTime();
                LocalTime aEnd   = aStart.plusMinutes(a.getDurationMin());
                return slotStart.isBefore(aEnd) && slotEnd.isAfter(aStart);
            });

            // Verifica conflito com bloqueios parciais
            boolean hasBlockConflict = blocks.stream()
                    .filter(b -> b.getStartTime() != null && b.getEndTime() != null)
                    .anyMatch(b -> slotStart.isBefore(b.getEndTime())
                               && slotEnd.isAfter(b.getStartTime()));

            if (!hasAppointmentConflict && !hasBlockConflict) {
                available.add(current);
            }

            current = current.plusMinutes(slotMin);
        }


        return available;
    }
}
