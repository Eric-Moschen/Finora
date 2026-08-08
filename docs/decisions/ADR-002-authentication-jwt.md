# ADR-002: Sistema de Autenticação com JWT

**Status**: APROVADO  
**Data**: 2026-08-07  
**Autores**: Finora Architecture Team

## Contexto

O projeto Finora necessita de um sistema de autenticação robusto, seguro e escalável que:
- Proteja dados do usuário
- Permita múltiplas sessões/dispositivos
- Implemente proteções contra ataques comuns
- Seja preparado para futuras melhorias (2FA, OAuth, etc)

## Decisão

### Aprovado: JWT + Refresh Tokens + Argon2id

**Componentes:**

1. **Access Token (JWT)**
   - Duração curta: 1 hora
   - Assinado com HS256
   - Enviado em Authorization header
   - Stateless (não requer verificação no banco para cada requisição)

2. **Refresh Token (JWT)**
   - Duração longa: 7 dias
   - Armazenado no banco (hash SHA-256)
   - Permite renovação de access token
   - Pode ser revogado

3. **Argon2id para Senhas**
   - Algoritmo moderno e seguro
   - Memory-hard, resistente a ataques GPU
   - Configurável (work factor, memory, parallelism)

4. **Rate Limiting**
   - Máx 5 tentativas de login em 15 min
   - Bloqueio por 30 minutos se excedido
   - Proteção contra brute force

5. **Proteção contra Enumeração**
   - Mensagens genéricas de erro
   - Não revelam se email existe
   - Login e forgot-password retornam mensagem igual

## Alternativas Consideradas

| Alternativa | Vantagens | Desvantagens | Motivo da Rejeição |
|---|---|---|---|
| **JWT (RECOMENDADO)** | Stateless, escalável, padrão | Revogação complexa | ✅ Escolhido |
| Sessions (server-side) | Fácil revogação | Não escalável, state no servidor | Menos adequado |
| **Refresh Tokens (RECOMENDADO)** | Seguro + bom UX | Mais complexo | ✅ Escolhido |
| Sem refresh | Simples | Tokens muito tempo | Risco de segurança |
| **Argon2id (RECOMENDADO)** | Moderno, seguro | Ligeiramente mais lento | ✅ Escolhido |
| bcrypt | Popular | Menos seguro que Argon2 | Argon2 superior |
| PBKDF2 | Maduro | Pode ser paralelizado por GPU | Argon2 é mais resistente |
| scrypt | Alternativa | Menos recomendado | Argon2 é melhor |

## Consequências

### Positivas ✅
- Segurança em primeiro lugar
- Escalável (stateless)
- Preparado para crescimento
- Padrão moderno da indústria
- Facilita integração futura (2FA, OAuth)
- Proteção completa contra ataques comuns

### Desafios ⚠️
- Implementação mais complexa
- Requer gerenciamento cuidadoso de tokens
- Revogação não é instantânea (propagação)
- Educação do usuário sobre segurança

### Mitigação
- Documentação clara
- Testes abrangentes
- Code reviews focados em segurança
- Monitoramento de atividades suspeitas

## Segurança

### Proteções Implementadas

```
┌─────────────────────────────────────────────────────┐
│                   Camada de Ataques                 │
├─────────────────────────────────────────────────────┤
│ Brute Force       → Rate limiting (5 tentativas)    │
│ Senha Fraca       → Validação de força              │
│ Timing Attack     → Função de comparação segura     │
│ User Enumeration  → Mensagens genéricas             │
│ Password Leak     → Argon2id + salt                 │
│ Token Steal       → HTTPS + Bearer token            │
│ XSS               → React sanitiza renderização     │
│ CSRF              → JSON + SameSite cookies         │
└─────────────────────────────────────────────────────┘
```

### Requisitos de Senha

- Mínimo 8 caracteres
- Pelo menos 1 maiúscula
- Pelo menos 1 número
- Pelo menos 1 caractere especial (!@#$%^&*)

### Fluxo de Recuperação Seguro

```
Usuário clica "Esqueci a senha"
         ↓
Envia email
         ↓
Backend gera token temporário (1 hora)
         ↓
Token armazenado como hash no banco
         ↓
Email enviado com link + token
         ↓
Usuário clica link, reseta senha
         ↓
Token marcado como usado
         ↓
Todos os refresh tokens revogados (força novo login)
```

## Implementação

### Estrutura de Módulo

```
auth/
├── auth.service.ts          (Lógica de negócio)
├── auth.controller.ts       (Endpoints REST)
├── auth.module.ts           (Configuração)
├── strategies/
│   └── jwt.strategy.ts      (Passport JWT)
├── guards/
│   └── jwt-auth.guard.ts    (Proteção de rotas)
├── decorators/
│   └── current-user.decorator.ts
├── dtos/
│   ├── register.dto.ts
│   ├── login.dto.ts
│   ├── refresh-token.dto.ts
│   ├── forgot-password.dto.ts
│   └── reset-password.dto.ts
└── __tests__/
    ├── auth.service.spec.ts
    └── auth.controller.e2e.spec.ts
```

### Endpoints

| Método | Path | Descrição | Auth |
|--------|------|-----------|------|
| POST | /api/auth/register | Registrar novo usuário | ❌ |
| POST | /api/auth/login | Fazer login | ❌ |
| POST | /api/auth/refresh | Renovar access token | ❌ |
| POST | /api/auth/logout | Fazer logout | ✅ |
| POST | /api/auth/forgot-password | Solicitar reset | ❌ |
| POST | /api/auth/reset-password | Resetar com token | ❌ |
| GET | /api/auth/me | Dados do usuário | ✅ |

### Banco de Dados

Três tabelas principais:
- `users` - Dados do usuário + credenciais
- `refresh_tokens` - Controle de sessões
- `password_reset_tokens` - Recuperação segura

## Validação

- ✅ Segurança: Argon2id, JWT, rate limiting, proteção contra enumeração
- ✅ Escalabilidade: Stateless, suporta múltiplas instâncias
- ✅ UX: Tokens permitem continuidade de sessão
- ✅ Auditoria: Logs de login/logout possíveis
- ✅ Conformidade: Segue OWASP Top 10

## Referências

- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [Argon2 Specification](https://github.com/P-H-C/phc-winner-argon2)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [NestJS Authentication](https://docs.nestjs.com/security/authentication)
- [Passport.js JWT Strategy](http://www.passportjs.org/packages/passport-jwt/)

---

**Approved by**: Finora Architecture Team  
**Implementation**: FASE 2 - Autenticação  
**Status**: ✅ COMPLETO
