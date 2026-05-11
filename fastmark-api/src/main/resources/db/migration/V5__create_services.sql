-- V5__create_services.sql
-- Serviços oferecidos por cada tenant

CREATE TABLE services (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name            VARCHAR(150) NOT NULL,
    description     VARCHAR(400),
    price           NUMERIC(10, 2) NOT NULL,
    duration_min    INTEGER NOT NULL DEFAULT 30,  -- duração em minutos
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    display_order   INTEGER NOT NULL DEFAULT 0,   -- ordem de exibição
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_services_tenant  ON services(tenant_id);
CREATE INDEX idx_services_active  ON services(tenant_id, active);
