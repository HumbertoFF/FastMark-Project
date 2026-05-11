-- V3__create_users.sql
-- Usuários autenticados: ADMIN (global) e OWNER (por tenant)

CREATE TYPE user_role AS ENUM ('ADMIN', 'OWNER');

CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id     UUID REFERENCES tenants(id) ON DELETE CASCADE,  -- NULL para ADMIN global
    name          VARCHAR(200) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          user_role NOT NULL DEFAULT 'OWNER',
    active        BOOLEAN NOT NULL DEFAULT TRUE,
    last_login    TIMESTAMP,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email    ON users(email);
CREATE INDEX idx_users_tenant   ON users(tenant_id);
CREATE INDEX idx_users_role     ON users(role);

-- Admin global inicial (senha: admin123 — TROQUE imediatamente!)
-- Hash BCrypt de "admin123"
INSERT INTO users (tenant_id, name, email, password_hash, role) VALUES
(NULL, 'Administrador', 'admin@barbershop.com',
 '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewvqM8J3m5.W8sPa',
 'ADMIN');
