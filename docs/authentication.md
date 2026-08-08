# Autenticação - Finora

## Visão Geral

O sistema de autenticação Finora usa:
- **JWT (JSON Web Tokens)** para access tokens (curta duração)
- **Refresh Tokens** para renovação segura
- **Argon2id** para hash de senhas
- **Rate Limiting** contra brute force

## Fluxos de Autenticação

### 1. Registro (Register)

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "fullName": "João Silva",
  "password": "Senha@123"
}
```

**Response 201:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "fullName": "João Silva"
  }
}
```

**Validações:**
- Email válido e único
- Nome com mínimo 3 caracteres
- Senha com mínimo 8 caracteres
- Senha deve conter: maiúscula, número, caractere especial

### 2. Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Senha@123"
}
```

**Response 200:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "fullName": "João Silva"
  }
}
```

**Proteções:**
- Máximo 5 tentativas falhadas
- Conta bloqueada por 30 minutos após limite
- Mensagem genérica de erro (não revela se email existe)

### 3. Refresh Token

```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response 200:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Validações:**
- Token não revogado
- Token não expirado
- Token existe no banco (controle de sessão)

### 4. Logout

```http
POST /api/auth/logout
Authorization: Bearer <accessToken>
```

**Response 200:**
```json
{
  "message": "Logout realizado com sucesso"
}
```

**Efeito:**
- Todos os refresh tokens do usuário são revogados
- Força re-autenticação em todos os dispositivos

### 5. Recuperação de Senha

**Passo 1: Solicitar Reset**
```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response 200:**
```json
{
  "message": "Se o email existe em nosso sistema, você receberá um link de recuperação de senha"
}
```

**Nota:** Mensagem genérica por segurança (proteção contra enumeração)

**Passo 2: Reset com Token**
```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "base64-token-received-in-email",
  "newPassword": "NovaSenha@123"
}
```

**Response 200:**
```json
{
  "message": "Senha alterada com sucesso"
}
```

**Proteções:**
- Token válido e não expirado (1 hora)
- Token não utilizado anteriormente
- Novos requisitos de força de senha
- Todos os refresh tokens são revogados (força re-login)

### 6. Obter Usuário Autenticado

```http
GET /api/auth/me
Authorization: Bearer <accessToken>
```

**Response 200:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "fullName": "João Silva",
  "phone": "+5511999999999",
  "createdAt": "2026-08-07T22:00:00Z"
}
```

## Estrutura de Tokens

### Access Token (JWT)

```
Header:
{
  "alg": "HS256",
  "typ": "JWT"
}

Payload:
{
  "sub": "user-id",
  "email": "user@example.com",
  "iat": 1691334000,
  "exp": 1691337600
}

Signature: HMAC-SHA256(header + payload, secret)
```

**Duração:** 1 hora (3600s)

### Refresh Token (JWT)

```
Payload:
{
  "sub": "user-id",
  "iat": 1691334000,
  "exp": 1691938800
}
```

**Duração:** 7 dias (604800s)

### Password Reset Token

- Gerado aleatoriamente com `crypto.randomBytes(32)`
- Armazenado como hash SHA-256 no banco
- Válido por 1 hora
- Pode ser utilizado apenas uma vez

## Segurança

### Proteções Implementadas

#### 1. Hashing de Senha
- **Algoritmo:** Argon2id
- **Rounds:** Configurável via env
- **Nunca armazenar:** senha em texto puro

```typescript
const passwordHash = await hash(password);
const isValid = await verify(passwordHash, password);
```

#### 2. JWT
- **Assinatura:** HS256 com secret seguro (32+ caracteres)
- **Expiração:** Access token curto (1h), Refresh token longo (7d)
- **Armazenamento:** Bearer token em Authorization header

#### 3. Rate Limiting (Brute Force)
- **Máximo:** 5 tentativas de login em 15 minutos
- **Ação:** Bloqueio por 30 minutos
- **Reset:** Ao login bem-sucedido

#### 4. Proteção contra Enumeração
- Login/Forgot-Password retornam mensagens genéricas
- Não revelam se email existe no sistema

#### 5. Token Storage
- Refresh tokens hasheados no banco
- Revogação possível via banco de dados
- Controle de sessão por usuário

#### 6. HTTPS (Produção)
- Obrigatório em produção
- Cookies com `Secure`, `HttpOnly`, `SameSite`

## Uso no Frontend

### Armazenamento de Tokens

**Melhor prática:** Armazenar no memory (React state/Context)
```typescript
const [accessToken, setAccessToken] = useState<string | null>(null);
const [refreshToken, setRefreshToken] = useState<string | null>(null);
```

**Se necessário localStorage:**
```typescript
localStorage.setItem('accessToken', token);
// Cuidado com XSS!
```

### Enviando Requests Autenticadas

```typescript
const response = await fetch('/api/auth/me', {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
});
```

### Renovando Token Automaticamente

```typescript
const interceptor = (error) => {
  if (error.response?.status === 401) {
    return refreshAccessToken()
      .then(({ accessToken }) => {
        setAccessToken(accessToken);
        // Retry original request
        return axiosInstance(error.config);
      });
  }
  return Promise.reject(error);
};

axiosInstance.interceptors.response.use(null, interceptor);
```

## Variáveis de Ambiente

```env
# JWT
JWT_SECRET=sua_chave_secreta_aqui_min_32_caracteres
JWT_EXPIRATION=3600
JWT_REFRESH_SECRET=seu_refresh_secret_aqui_min_32_caracteres
JWT_REFRESH_EXPIRATION=604800

# Segurança
BCRYPT_ROUNDS=10

# Email (para futuro)
SMTP_HOST=
SMTP_PORT=
```

## Testes

### Teste de Registro
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "fullName": "Test User",
    "password": "TestPassword@123"
  }'
```

### Teste de Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword@123"
  }'
```

### Teste Autenticado (GET /me)
```bash
curl -X GET http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer {accessToken}"
```

## Erros Comuns

| Erro | Causa | Solução |
|------|-------|--------|
| `401 - Email ou senha inválidos` | Credenciais incorretas | Verificar email/senha |
| `409 - Email já registrado` | Email duplicado | Usar outro email ou fazer login |
| `400 - Senha inválida` | Não atende critérios | Mínimo 8 chars, maiúscula, número, especial |
| `401 - Conta bloqueada` | Muitas tentativas | Aguardar 30 minutos |
| `401 - Token inválido` | JWT expirado ou inválido | Fazer refresh ou novo login |

## Fluxo Completo de Autenticação

```
1. Usuário acessa aplicação
   ↓
2. Clica em "Registrar" ou "Login"
   ↓
3. Backend gera Access Token (1h) + Refresh Token (7d)
   ↓
4. Frontend armazena tokens
   ↓
5. Requisições posteriores incluem JWT no Authorization header
   ↓
6. Backend valida JWT
   ↓
7. Se expirado → Frontend usa Refresh Token para renovar
   ↓
8. Usuário faz logout → Tokens são revogados
```

## Próximas Melhorias (Futuro)

- ✅ Email verification na fase UX
- ✅ 2FA (Two-Factor Authentication)
- ✅ OAuth com Google/GitHub
- ✅ WebAuthn/Passkeys
- ✅ Notificações de login suspeito
- ✅ Histórico de logins

---

**Versão:** 0.1.0
**Última atualização:** 2026-08-07
**Status:** Implementação Fase 2 - Autenticação Completa
