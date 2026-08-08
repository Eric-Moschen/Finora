-- Migration 003: Create Password Reset Tokens Table
-- For secure password recovery flow

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT false,
  used_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id 
  ON password_reset_tokens(user_id);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_expires_at 
  ON password_reset_tokens(expires_at);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token_hash 
  ON password_reset_tokens(token_hash);

-- Comments
COMMENT ON TABLE password_reset_tokens IS 'Tokens temporários para recuperação segura de senha';
COMMENT ON COLUMN password_reset_tokens.token_hash IS 'Hash do token (nunca armazenar token em texto puro)';
COMMENT ON COLUMN password_reset_tokens.expires_at IS 'Expiração do token (geralmente 1 hora)';
COMMENT ON COLUMN password_reset_tokens.used IS 'Se o token já foi utilizado';
COMMENT ON COLUMN password_reset_tokens.used_at IS 'Quando o token foi utilizado';
