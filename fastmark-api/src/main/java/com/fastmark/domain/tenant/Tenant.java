package com.fastmark.domain.tenant;

import com.fastmark.domain.theme.Theme;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "tenants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Tenant {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 100)
    private String slug;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "theme_id")
    private Theme theme;

    @Column(name = "whatsapp_number", length = 20)
    private String whatsappNumber;

    @Column(name = "multi_professional", nullable = false)
    private Boolean multiProfessional = false;

    @Column(name = "slot_duration_min", nullable = false)
    private Integer slotDurationMin = 30;

    // JSONB — armazena horários de funcionamento por dia da semana
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "business_hours", columnDefinition = "jsonb")
    @Builder.Default
    private Map<String, BusinessHourSlot> businessHours = defaultBusinessHours();

    private static Map<String, BusinessHourSlot> defaultBusinessHours() {
        Map<String, BusinessHourSlot> hours = new java.util.LinkedHashMap<>();
        hours.put("MON", new BusinessHourSlot("08:00", "18:00", true));
        hours.put("TUE", new BusinessHourSlot("08:00", "18:00", true));
        hours.put("WED", new BusinessHourSlot("08:00", "18:00", true));
        hours.put("THU", new BusinessHourSlot("08:00", "18:00", true));
        hours.put("FRI", new BusinessHourSlot("08:00", "18:00", true));
        hours.put("SAT", new BusinessHourSlot("08:00", "13:00", true));
        hours.put("SUN", new BusinessHourSlot("08:00", "12:00", false));
        return hours;
    }

    @Column(length = 300)
    private String address;

    @Column(length = 100)
    private String city;

    @Column(nullable = false)
    private Boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Classe interna para mapear cada dia da semana no JSON
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BusinessHourSlot {
        private String open;
        private String close;
        private Boolean enabled;
    }
}
