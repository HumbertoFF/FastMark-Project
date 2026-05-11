-- V6__create_appointments.sql
-- Agendamentos dos clientes

CREATE TYPE appointment_status AS ENUM (
    'PENDING',    -- aguardando confirmação
    'CONFIRMED',  -- confirmado
    'CANCELLED',  -- cancelado
    'COMPLETED',  -- concluído (passou da data)
    'NO_SHOW'     -- cliente não compareceu
);

CREATE TABLE appointments (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    professional_id     UUID NOT NULL REFERENCES professionals(id),
    client_name         VARCHAR(200) NOT NULL,
    client_phone        VARCHAR(20)  NOT NULL,
    appointment_date    DATE NOT NULL,
    appointment_time    TIME NOT NULL,
    duration_min        INTEGER NOT NULL,          -- soma das durações dos serviços
    total_price         NUMERIC(10, 2) NOT NULL,   -- soma dos preços no momento
    status              appointment_status NOT NULL DEFAULT 'CONFIRMED',
    notes               VARCHAR(500),              -- observações do cliente
    cancel_hash         VARCHAR(64) NOT NULL UNIQUE, -- hash para link de cancelamento
    whatsapp_sent       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Tabela de junção: quais serviços estão em cada agendamento
CREATE TABLE appointment_services (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id  UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    service_id      UUID NOT NULL REFERENCES services(id),
    service_name    VARCHAR(150) NOT NULL,           -- snapshot do nome
    price_snapshot  NUMERIC(10, 2) NOT NULL,         -- snapshot do preço
    duration_min    INTEGER NOT NULL                 -- snapshot da duração
);

CREATE INDEX idx_appointments_tenant       ON appointments(tenant_id);
CREATE INDEX idx_appointments_professional ON appointments(professional_id);
CREATE INDEX idx_appointments_date         ON appointments(tenant_id, appointment_date);
CREATE INDEX idx_appointments_phone        ON appointments(tenant_id, client_phone);
CREATE INDEX idx_appointments_cancel_hash  ON appointments(cancel_hash);
CREATE INDEX idx_appt_services_appointment ON appointment_services(appointment_id);
