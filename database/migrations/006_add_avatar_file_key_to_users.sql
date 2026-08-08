-- Migration 006: Add Avatar File Key to Users
-- For future S3/cloud storage support

ALTER TABLE users ADD COLUMN IF NOT EXISTS (
  avatar_file_key VARCHAR(500) NULL
);

COMMENT ON COLUMN users.avatar_file_key IS 'Chave do arquivo no storage (S3, etc) para futura otimização';
