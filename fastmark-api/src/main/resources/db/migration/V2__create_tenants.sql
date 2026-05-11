-- V2__create_tenants.sql
-- Cada barbearia/estabelecimento é um tenant

CREATE TABLE tenants (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                 VARCHAR(100) NOT NULL UNIQUE,  -- ex: joao-barbearia
    name                 VARCHAR(200) NOT NULL,
    logo_url             VARCHAR(500),
    theme_id             UUID REFERENCES themes(id),
    whatsapp_number      VARCHAR(20),                   -- número para disparos Z-API
    multi_professional   BOOLEAN NOT NULL DEFAULT FALSE,
    -- Horários de atendimento: JSON com cada dia da semana
    -- Exemplo: {"MON":{"open":"08:00","close":"18:00","enabled":true}, ...}
    business_hours       JSONB NOT NULL DEFAULT '{
        "MON": {"open": "08:00", "close": "18:00", "enabled": true},
        "TUE": {"open": "08:00", "close": "18:00", "enabled": true},
        "WED": {"open": "08:00", "close": "18:00", "enabled": true},
        "THU": {"open": "08:00", "close": "18:00", "enabled": true},
        "FRI": {"open": "08:00", "close": "18:00", "enabled": true},
        "SAT": {"open": "08:00", "close": "13:00", "enabled": true},
        "SUN": {"open": "08:00", "close": "12:00", "enabled": false}
    }',
    slot_duration_min    INTEGER NOT NULL DEFAULT 30,   -- intervalo entre horários
    address              VARCHAR(300),
    city                 VARCHAR(100),
    active               BOOLEAN NOT NULL DEFAULT TRUE,
    created_at           TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tenants_slug ON tenants(slug);
CREATE INDEX idx_tenants_active ON tenants(active);
