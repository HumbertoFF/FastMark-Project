-- V1__create_themes.sql
-- Temas visuais disponíveis (gerenciados pelo admin)

CREATE TABLE themes (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(100) NOT NULL,
    category    VARCHAR(50)  NOT NULL,   -- barbearia, salao, clinica, etc.
    primary_color    VARCHAR(7) NOT NULL, -- hex ex: #1A1A2E
    secondary_color  VARCHAR(7) NOT NULL,
    accent_color     VARCHAR(7) NOT NULL,
    bg_color         VARCHAR(7) NOT NULL,
    text_color       VARCHAR(7) NOT NULL,
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Temas padrão
INSERT INTO themes (name, category, primary_color, secondary_color, accent_color, bg_color, text_color) VALUES
('Clássico Escuro',   'barbearia', '#1A1A2E', '#16213E', '#E94560', '#0F3460', '#EAEAEA'),
('Barbearia Ouro',    'barbearia', '#2C1810', '#4A2C17', '#C9A84C', '#1A0E09', '#F5F0E8'),
('Moderno Cinza',     'barbearia', '#2D2D2D', '#3D3D3D', '#FF6B35', '#1A1A1A', '#FFFFFF'),
('Verde Natureza',    'salao',     '#1B4332', '#2D6A4F', '#95D5B2', '#081C15', '#F0FFF4'),
('Rosa Elegante',     'salao',     '#4A0E2E', '#6B1D45', '#F48FB1', '#2D0920', '#FFF0F5'),
('Azul Corporativo',  'clinica',   '#0D1B2A', '#1B2A3F', '#4FC3F7', '#050D14', '#E8F4FD'),
('Laranja Energia',   'academia',  '#1A0500', '#3D0E00', '#FF5722', '#0D0300', '#FFF3E0'),
('Roxo Premium',      'barbearia', '#1A0533', '#2E0D52', '#9C27B0', '#0D0020', '#F3E5F5');
