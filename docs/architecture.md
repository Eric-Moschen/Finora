# Arquitetura Finora

## Visão Geral

Finora é um sistema SaaS de controle financeiro pessoal construído com:
- **Frontend**: React moderno com Material-UI
- **Backend**: NestJS com TypeORM
- **Banco de Dados**: PostgreSQL relacional
- **Autenticação**: JWT com Refresh Tokens

## Diagrama de Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                      Cliente (Browser)                       │
└─────────────────────────────────────────────────────────────┘
                            ↓ HTTP/HTTPS
┌─────────────────────────────────────────────────────────────┐
│                  Finora Frontend (React)                     │
│  ┌─────────────┬──────────────┬──────────────┐              │
│  │ Components  │    Pages     │   Services   │              │
│  └─────────────┴──────────────┴──────────────┘              │
└─────────────────────────────────────────────────────────────┘
                            ↓ REST API (JSON)
┌─────────────────────────────────────────────────────────────┐
│               Finora Backend (NestJS)                        │
│  ┌──────────────────────────────────────────────────┐       │
│  │              API Controllers (REST)               │       │
│  │  /auth /users /accounts /categories /reports    │       │
│  └──────────────────────────────────────────────────┘       │
│                       ↓                                      │
│  ┌──────────────────────────────────────────────────┐       │
│  │   Services (Business Logic)                      │       │
│  │  AuthService, AccountService, ReportService     │       │
│  └──────────────────────────────────────────────────┘       │
│                       ↓                                      │
│  ┌──────────────────────────────────────────────────┐       │
│  │   Repositories (Data Access)                     │       │
│  │  UserRepository, AccountRepository, etc         │       │
│  └──────────────────────────────────────────────────┘       │
│                       ↓                                      │
│  ┌──────────────────────────────────────────────────┐       │
│  │   Guards & Middleware                            │       │
│  │  AuthGuard, RolesGuard, ValidationPipe          │       │
│  └──────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────┘
                       ↓ SQL (TypeORM)
┌─────────────────────────────────────────────────────────────┐
│            PostgreSQL Database (15+)                         │
│  ┌──────────────────────────────────────────────────┐       │
│  │  users │ categories │ accounts │ notifications  │       │
│  │  installments │ recurrences │ audit_logs       │       │
│  └──────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────┘
```

## Padrões de Arquitetura

### 1. **Clean Architecture**
```
Controller → Service → Repository → Database
```

### 2. **Módulos NestJS**
Cada feature é um módulo independente:
```
auth/
├── auth.controller.ts
├── auth.service.ts
├── auth.module.ts
└── strategies/
    ├── jwt.strategy.ts
    └── local.strategy.ts

accounts/
├── accounts.controller.ts
├── accounts.service.ts
├── accounts.repository.ts
├── accounts.module.ts
└── entities/
    ├── account.entity.ts
    └── installment.entity.ts
```

### 3. **Camadas**

#### API Layer (Controllers)
- Recebem requisições HTTP
- Validam entrada com DTOs
- Delegam lógica aos Services
- Retornam respostas HTTP

#### Business Logic (Services)
- Lógica de negócio principal
- Regras financeiras
- Orquestração de operações
- Validações complexas

#### Data Access (Repositories)
- Acesso ao banco de dados
- Queries otimizadas
- Transações
- Isolamento de SQL

#### Database (PostgreSQL)
- Armazenamento relacional
- Integridade de dados
- Constraints
- Índices para performance

## Multi-tenancy & Isolamento

**Princípio Crítico**: Um usuário NUNCA pode acessar dados de outro usuário.

### Implementação
```typescript
// No controller/service, SEMPRE extrair usuário do contexto autenticado
@Get()
@UseGuards(AuthGuard('jwt'))
getAccounts(@Request() req: RequestWithUser) {
  // NUNCA confiar em query params ou body para identificar usuário
  const userId = req.user.id; // ← Seguro, vem do JWT
  
  return this.accountsService.findByUserId(userId);
}
```

### No Banco
```sql
-- SEMPRE filtrar por user_id
SELECT * FROM accounts 
WHERE user_id = $1 AND deleted_at IS NULL;
```

## Fluxo de Autenticação

```
1. Usuário entra email/senha
        ↓
2. Backend verifica credenciais
        ↓
3. Gera JWT (access token) + Refresh Token
        ↓
4. Frontend armazena tokens
        ↓
5. Requisições subsequentes incluem JWT
        ↓
6. Backend valida JWT
        ↓
7. Token expirado? Usa Refresh Token para renovar
```

## Segurança

### Camada de Autenticação
- ✅ Senhas com Argon2id
- ✅ JWT com expiração
- ✅ Refresh Tokens separados
- ✅ Rate limiting em login
- ✅ Proteção contra brute force

### Camada de Validação
- ✅ DTOs com class-validator
- ✅ Validação de entrada rigorosa
- ✅ Type checking com TypeScript
- ✅ Sanitização de dados

### Camada de Dados
- ✅ ORM proteção contra SQL Injection
- ✅ Parameterized queries
- ✅ Constraints no banco
- ✅ Foreign keys

### Camada de Acesso
- ✅ Guards para autorização
- ✅ Verificação de ownership
- ✅ Isolamento por usuário

## Performance & Escalabilidade

### Estratégias
- **Índices**: Criados em colunas frequentemente filtradas
- **Paginação**: Todos os endpoints retornam dados paginados
- **Cache**: Preparado com Redis (futuro)
- **Lazy Loading**: Frontend carrega dados sob demanda

### Monólito Modular
```
Início: 1 backend monolítico
        ↓ (crescimento)
100k usuários: Ainda funciona bem
        ↓ (se necessário dividir)
Microserviços: Separar por domínio (Auth, Accounts, Reports)
```

## Deployment

### Desenvolvimento
```yaml
docker-compose.yml
├── PostgreSQL (container)
├── Backend (container, volume para hot reload)
├── Frontend (container, volume para hot reload)
```

### Produção (futuro)
```
Kubernetes / Docker Swarm
├── Backend (escalável, load balanced)
├── PostgreSQL (managed service recomendado)
├── Frontend (CDN)
├── CI/CD pipeline (GitHub Actions)
```

## Observabilidade

### Logs
- Estruturados em JSON
- Sem dados sensíveis (senhas, tokens)
- Agregados em um serviço de logs

### Métricas
- Endpoints de health check
- Métricas de performance (tempo de resposta)
- Taxa de erro

### Monitoramento
```
GET /health → { status: "ok", uptime: "..." }
GET /readiness → { ready: true }
GET /metrics → Prometheus metrics
```

## Diagrama de Entidades Iniciais

```
users (1)
  ├─ (1:N) → accounts
  ├─ (1:N) → categories
  ├─ (1:N) → notifications
  └─ (1:N) → audit_logs

accounts (1)
  ├─ (N:1) → users
  ├─ (N:1) → categories
  └─ (1:1 or 1:N) → installments (se parcelado)

installments (1)
  └─ (N:1) → accounts (parcelado)

categories (1)
  └─ (N:1) → users
```

## Evolução Futura

A arquitetura suporta:
- ✅ Receitas
- ✅ Múltiplas contas bancárias
- ✅ Cartões de crédito
- ✅ Investimentos
- ✅ Metas financeiras
- ✅ Importação OFX
- ✅ Open Finance
- ✅ App mobile nativo

Sem necessidade de reescrever a arquitetura.

---

**Versão**: 0.1.0
**Última atualização**: 2026-08-07
**Status**: Implementação em andamento (FASE 1 completa)
