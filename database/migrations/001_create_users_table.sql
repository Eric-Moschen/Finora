-- Migration 001: Create Users Table
-- This is the initial migration that creates the foundation for user management

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  birth_date DATE,
  avatar_url VARCHAR(500),
  notification_preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL
);

-- Indexes para performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_deleted_at ON users(deleted_at);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Comments
COMMENT ON TABLE users IS 'Tabela principal de usuários do sistema Finora';
COMMENT ON COLUMN users.id IS 'Identificador único do usuário (UUID)';
COMMENT ON COLUMN users.email IS 'E-mail único do usuário, usado para login';
COMMENT ON COLUMN users.password_hash IS 'Hash da senha usando Argon2id';
COMMENT ON COLUMN users.notification_preferences IS 'JSON com preferências de notificações do usuário';
COMMENT ON COLUMN users.deleted_at IS 'Soft delete - preserva histórico para auditoria';
