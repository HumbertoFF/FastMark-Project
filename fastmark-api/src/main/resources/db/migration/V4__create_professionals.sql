-- V4__create_professionals.sql
-- Profissionais por tenant (barbeiros, cabeleireiros, etc.)

CREATE TABLE professionals (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id   UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name        VARCHAR(200) NOT NULL,
    photo_url   VARCHAR(500),
    bio         VARCHAR(500),
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_professionals_tenant  ON professionals(tenant_id);
CREATE INDEX idx_professionals_active  ON professionals(tenant_id, active);
