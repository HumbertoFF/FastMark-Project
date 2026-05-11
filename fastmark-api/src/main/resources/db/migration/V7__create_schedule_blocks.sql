-- V7__create_schedule_blocks.sql
-- Bloqueios de agenda: férias, feriados, horários reservados

CREATE TYPE block_type AS ENUM (
    'HOLIDAY',      -- feriado
    'VACATION',     -- férias
    'PERSONAL',     -- compromisso pessoal
    'OTHER'         -- outro motivo
);

CREATE TABLE schedule_blocks (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    professional_id UUID REFERENCES professionals(id) ON DELETE CASCADE, -- NULL = bloqueia todos
    block_date      DATE NOT NULL,
    start_time      TIME,           -- NULL = dia inteiro bloqueado
    end_time        TIME,           -- NULL = dia inteiro bloqueado
    block_type      block_type NOT NULL DEFAULT 'OTHER',
    reason          VARCHAR(300),
    created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_blocks_tenant       ON schedule_blocks(tenant_id);
CREATE INDEX idx_blocks_professional ON schedule_blocks(professional_id);
CREATE INDEX idx_blocks_date         ON schedule_blocks(tenant_id, block_date);
