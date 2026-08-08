-- Migration 005: Create Audit Logs Table
-- For tracking all important user actions and changes

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(100) NOT NULL,
  resource VARCHAR(100) NOT NULL,
  resource_id UUID NULL,
  old_values JSONB NULL,
  new_values JSONB NULL,
  ip_address VARCHAR(45),
  user_agent VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes para queries comuns
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id 
  ON audit_logs(user_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_action 
  ON audit_logs(action);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at 
  ON audit_logs(created_at);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id_created_at 
  ON audit_logs(user_id, created_at DESC);

-- Comments
COMMENT ON TABLE audit_logs IS 'Log de auditoria de todas as ações importantes do usuário';
COMMENT ON COLUMN audit_logs.action IS 'Tipo de ação: UPDATE_PROFILE, CHANGE_PASSWORD, UPDATE_PREFERENCES, UPLOAD_AVATAR, DELETE_ACCOUNT';
COMMENT ON COLUMN audit_logs.resource IS 'Recurso afetado: USER, PROFILE, PASSWORD, PREFERENCES, AVATAR';
COMMENT ON COLUMN audit_logs.old_values IS 'Valores anteriores em JSON';
COMMENT ON COLUMN audit_logs.new_values IS 'Novos valores em JSON';
COMMENT ON COLUMN audit_logs.ip_address IS 'Endereço IP da requisição';
COMMENT ON COLUMN audit_logs.user_agent IS 'User-Agent do navegador/cliente';
