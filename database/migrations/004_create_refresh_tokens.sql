-- Migration 004: Create Refresh Tokens Table
-- For token blacklisting and session management

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  revoked BOOLEAN DEFAULT false,
  revoked_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id 
  ON refresh_tokens(user_id);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at 
  ON refresh_tokens(expires_at);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token_hash 
  ON refresh_tokens(token_hash);

-- Comments
COMMENT ON TABLE refresh_tokens IS 'Tokens de renovação e sessão do usuário';
COMMENT ON COLUMN refresh_tokens.token_hash IS 'Hash do refresh token para segurança';
COMMENT ON COLUMN refresh_tokens.expires_at IS 'Expiração do refresh token (geralmente 7 dias)';
COMMENT ON COLUMN refresh_tokens.revoked IS 'Se o token foi revogado (logout, mudança de senha)';
COMMENT ON COLUMN refresh_tokens.revoked_at IS 'Quando o token foi revogado';
