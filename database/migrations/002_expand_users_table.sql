-- Migration 002: Expand Users Table for Authentication
-- Add authentication-related fields to the users table

ALTER TABLE users ADD COLUMN IF NOT EXISTS (
  last_login_at TIMESTAMP NULL,
  login_attempts INT DEFAULT 0,
  locked_until TIMESTAMP NULL,
  email_verified BOOLEAN DEFAULT false,
  email_verified_at TIMESTAMP NULL
);

-- Indexes for authentication lookups
CREATE INDEX IF NOT EXISTS idx_users_email_verified 
  ON users(email, email_verified);

CREATE INDEX IF NOT EXISTS idx_users_locked_until 
  ON users(locked_until);

CREATE INDEX IF NOT EXISTS idx_users_last_login_at 
  ON users(last_login_at);

-- Comments
COMMENT ON COLUMN users.last_login_at IS 'Data/hora do último login bem-sucedido';
COMMENT ON COLUMN users.login_attempts IS 'Contador de tentativas falhadas de login para brute force protection';
COMMENT ON COLUMN users.locked_until IS 'Timestamp até quando a conta está bloqueada por muitas tentativas';
COMMENT ON COLUMN users.email_verified IS 'Indica se o email foi verificado (preparado para futura verificação)';
COMMENT ON COLUMN users.email_verified_at IS 'Data/hora da verificação do email';
