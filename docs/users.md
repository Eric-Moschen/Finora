# Gerenciamento de Usuários - Finora

## Visão Geral

Módulo completo de gerenciamento de perfil de usuário com:
- Visualização e edição de dados pessoais
- Gerenciamento de preferências de notificação
- Upload e gerenciamento de avatar
- Mudança segura de senha
- Auditoria completa de alterações

## Endpoints

### Perfil do Usuário

#### Obter Perfil

```http
GET /api/users/profile
Authorization: Bearer <accessToken>
```

**Response 200:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "fullName": "João Silva",
  "phone": "+5511999999999",
  "birthDate": "1990-05-15",
  "avatarUrl": "/uploads/avatars/user-id-uuid.jpg",
  "createdAt": "2026-08-07T22:00:00Z"
}
```

#### Atualizar Perfil

```http
PATCH /api/users/profile
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "fullName": "João Pedro Silva",
  "phone": "+5511988888888",
  "birthDate": "1990-05-15"
}
```

**Validações:**
- `fullName`: Mínimo 3 caracteres
- `phone`: Formato válido (regex internacional)
- `birthDate`: Formato ISO (YYYY-MM-DD)
- Todos os campos são opcionais

**Response 200:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "fullName": "João Pedro Silva",
  "phone": "+5511988888888",
  "birthDate": "1990-05-15",
  "avatarUrl": "/uploads/avatars/...",
  "createdAt": "2026-08-07T22:00:00Z"
}
```

### Preferências

#### Obter Preferências

```http
GET /api/users/preferences
Authorization: Bearer <accessToken>
```

**Response 200:**
```json
{
  "notificationsByEmail": true,
  "notificationsByPush": false,
  "notificationsByApp": true,
  "notificationFrequency": "IMMEDIATELY"
}
```

#### Atualizar Preferências

```http
PATCH /api/users/preferences
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "notificationsByEmail": true,
  "notificationsByPush": false,
  "notificationsByApp": true,
  "notificationFrequency": "DAILY"
}
```

**Campos:**
- `notificationsByEmail`: Receber notificações por email
- `notificationsByPush`: Receber push notifications
- `notificationsByApp`: Receber notificações internas
- `notificationFrequency`: IMMEDIATELY, DAILY, WEEKLY

**Response 200:**
```json
{
  "notificationsByEmail": true,
  "notificationsByPush": false,
  "notificationsByApp": true,
  "notificationFrequency": "DAILY"
}
```

### Avatar

#### Upload de Avatar

```http
POST /api/users/avatar
Authorization: Bearer <accessToken>
Content-Type: multipart/form-data

file: <binary image data>
```

**Validações:**
- Tipos aceitos: JPEG, PNG, WebP
- Tamanho máximo: 5MB
- O arquivo anterior é deletado automaticamente

**Response 200:**
```json
{
  "avatarUrl": "/uploads/avatars/user-id-uuid.jpg"
}
```

**Erros:**
- `400` - Arquivo não enviado
- `400` - Arquivo muito grande (> 5MB)
- `400` - Tipo de arquivo não permitido

### Senha

#### Mudar Senha

```http
POST /api/users/change-password
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "currentPassword": "SenhaAtual@123",
  "newPassword": "NovaSenha@456"
}
```

**Validações:**
- Senha atual deve estar correta
- Nova senha deve ter mínimo 8 caracteres
- Nova senha deve conter: maiúscula, número, caractere especial

**Response 200:**
```json
{
  "message": "Senha alterada com sucesso"
}
```

**Efeito:**
- Todos os refresh tokens do usuário são revogados
- Força re-autenticação em todos os dispositivos

**Erros:**
- `400` - Senha atual incorreta
- `400` - Validação de nova senha falhou

### Auditoria

#### Obter Histórico de Auditoria

```http
GET /api/users/audit-log
Authorization: Bearer <accessToken>
```

**Response 200:**
```json
[
  {
    "id": "uuid",
    "action": "UPDATE_PROFILE",
    "resource": "PROFILE",
    "oldValues": {
      "fullName": "João Silva"
    },
    "newValues": {
      "fullName": "João Pedro Silva"
    },
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0...",
    "createdAt": "2026-08-07T22:15:00Z"
  },
  {
    "id": "uuid",
    "action": "CHANGE_PASSWORD",
    "resource": "PASSWORD",
    "oldValues": { "password": "***" },
    "newValues": { "password": "***" },
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0...",
    "createdAt": "2026-08-07T22:10:00Z"
  }
]
```

**Ações Registradas:**
- `UPDATE_PROFILE` - Atualização de dados pessoais
- `CHANGE_PASSWORD` - Mudança de senha
- `UPDATE_PREFERENCES` - Alteração de preferências
- `UPLOAD_AVATAR` - Upload de novo avatar
- `DELETE_ACCOUNT` - Exclusão de conta (futuro)

## Estrutura de Dados

### Preferências (JSON)

```json
{
  "notificationsByEmail": boolean,
  "notificationsByPush": boolean,
  "notificationsByApp": boolean,
  "notificationFrequency": "IMMEDIATELY" | "DAILY" | "WEEKLY"
}
```

### Audit Log

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Identificador único |
| `action` | String | Tipo de ação realizada |
| `resource` | String | Recurso afetado |
| `oldValues` | JSON | Valores anteriores |
| `newValues` | JSON | Novos valores |
| `ipAddress` | String | IP do cliente |
| `userAgent` | String | User-Agent do navegador |
| `createdAt` | Timestamp | Data/hora da ação |

## Segurança

### Proteções Implementadas

#### 1. Autorização
- Apenas usuário autenticado pode acessar seu perfil
- OwnershipGuard verifica se é seu próprio perfil

#### 2. Validação de Entrada
- Email único (checagem ao atualizar)
- Formato de telefone validado
- Força de nova senha equivalente ao cadastro

#### 3. Avatar
- Validação de tipo MIME
- Limite de tamanho (5MB)
- Nomes de arquivo aleatórios (UUID)
- Metadados não preservados

#### 4. Auditoria
- Todas as alterações registradas
- IP e User-Agent capturados
- Valores antigos e novos armazenados
- Senhas nunca armazenadas em texto puro

#### 5. Mudança de Senha
- Verificação de senha atual obrigatória
- Todos os tokens revogados (força re-login em todos dispositivos)
- Requisitos de força iguais ao cadastro

## Fluxo de Upload de Avatar

```
1. Usuário seleciona arquivo
        ↓
2. Frontend faz POST multipart/form-data
        ↓
3. Backend valida:
   - Tipo MIME (jpg, png, webp)
   - Tamanho máximo (5MB)
        ↓
4. Gera nome único: {userId}-{uuid}{ext}
        ↓
5. Salva em disco: uploads/avatars/
        ↓
6. Deleta avatar anterior se existir
        ↓
7. Atualiza user.avatarUrl
        ↓
8. Registra em auditoria
        ↓
9. Retorna URL do novo avatar
```

## Exemplo de Uso Completo

### 1. Usuário faz login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Senha@123"
  }'
```

Resposta:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "fullName": "João Silva"
  }
}
```

### 2. Obter perfil
```bash
curl -X GET http://localhost:3001/api/users/profile \
  -H "Authorization: Bearer {accessToken}"
```

### 3. Atualizar perfil
```bash
curl -X PATCH http://localhost:3001/api/users/profile \
  -H "Authorization: Bearer {accessToken}" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "João Pedro Silva",
    "phone": "+5511988888888"
  }'
```

### 4. Upload de avatar
```bash
curl -X POST http://localhost:3001/api/users/avatar \
  -H "Authorization: Bearer {accessToken}" \
  -F "file=@/path/to/avatar.jpg"
```

### 5. Verificar auditoria
```bash
curl -X GET http://localhost:3001/api/users/audit-log \
  -H "Authorization: Bearer {accessToken}"
```

## Tratamento de Erros

| Erro | Status | Descrição |
|------|--------|-----------|
| Usuário não encontrado | 404 | ID do usuário inválido |
| Arquivo não enviado | 400 | Campo de arquivo vazio |
| Arquivo muito grande | 400 | Exceeds 5MB limit |
| Tipo inválido | 400 | MIME type not allowed |
| Senha incorreta | 400 | Current password doesn't match |
| Não autenticado | 401 | Missing/invalid JWT token |

## Futuras Melhorias

- ✅ Email verification na fase UX
- ✅ Crop/resize de avatar
- ✅ Exportar dados do usuário (GDPR)
- ✅ Deletar conta com confirmação
- ✅ Avatar em S3/CDN
- ✅ Notificações por email
- ✅ Histórico de logins por dispositivo

---

**Versão**: 0.1.0  
**Última atualização**: 2026-08-07  
**Status**: Implementação Fase 3 - Gerenciamento de Usuários Completo
