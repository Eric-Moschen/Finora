# 💰 Finora - Sistema SaaS de Controle Financeiro Pessoal

Um sistema web responsivo para gerenciamento de contas pessoais, desenvolvido com arquitetura profissional e pronto para produção.

## 🎯 Objetivo

Permitir que cada usuário tenha seu próprio ambiente financeiro isolado para:
- Cadastrar e controlar contas fixas, variáveis e parceladas
- Visualizar previsões financeiras
- Gerar relatórios detalhados
- Receber notificações sobre vencimentos
- Consultar histórico financeiro

## 🏗️ Arquitetura

**Stack Tecnológica:**
- **Frontend**: React 18 + TypeScript + Vite + Material-UI
- **Backend**: NestJS + TypeORM
- **Banco de Dados**: PostgreSQL 15
- **Autenticação**: JWT + Refresh Tokens
- **Containerização**: Docker & Docker Compose

## 📋 Pré-requisitos

- Docker & Docker Compose
- Node.js 20+ (para desenvolvimento local sem Docker)
- PostgreSQL 15+ (para desenvolvimento local sem Docker)

## 🚀 Quick Start

### Com Docker Compose (Recomendado)

```bash
# 1. Clonar o repositório
git clone <repository-url>
cd finora

# 2. Configurar variáveis de ambiente
cp .env.example .env

# 3. Iniciar os containers
docker-compose up -d

# 4. Aguardar o setup (aproximadamente 30 segundos)
docker-compose logs -f

# 5. Acessar a aplicação
# Frontend: http://localhost:3000
# API Docs: http://localhost:3001/api
```

### Desenvolvimento Local (sem Docker)

```bash
# Backend
cd backend
npm install
npm run start:dev

# Frontend (em outro terminal)
cd frontend
npm install
npm run dev
```

### Erro de senha do PostgreSQL

Se o backend iniciar com `password authentication failed for user "finora"`, confira qual PostgreSQL esta respondendo na porta `5432`.

As credenciais de desenvolvimento esperadas pelo projeto sao:

```bash
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=finora
DB_PASSWORD=finora_dev_password
DB_NAME=finora_dev
```

Quando o banco foi criado antes com outra senha, atualizar `docker-compose.yml` ou `.env` nao altera a senha gravada no volume existente. Nesse caso, use um `.env` com a senha real do banco atual ou recrie apenas o banco de desenvolvimento com `docker compose down -v` antes de subir os containers novamente.

## 📁 Estrutura do Projeto

```
finora/
├── backend/                 # NestJS backend
│   ├── src/
│   │   ├── modules/        # Módulos de funcionalidades
│   │   ├── common/         # Guards, decorators, filters
│   │   ├── database/       # Entities, migrations
│   │   └── main.ts
│   ├── package.json
│   └── Dockerfile
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── pages/          # Páginas/rotas
│   │   ├── services/       # Serviços de API
│   │   └── App.tsx
│   ├── package.json
│   └── Dockerfile
├── database/               # Migrations SQL
│   └── migrations/
├── docs/                   # Documentação
│   └── decisions/          # ADRs (Architecture Decision Records)
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🔐 Segurança

- Autenticação com JWT seguro
- Senhas com hash Argon2id
- Validação de entrada com class-validator
- Proteção contra SQL Injection (ORM)
- CORS configurado
- Rate limiting preparado
- Multi-tenancy com isolamento total de dados

## 📚 Documentação

- [Arquitetura](./docs/architecture.md)
- [Banco de Dados](./docs/database.md)
- [API](./docs/api.md)
- [Autenticação](./docs/authentication.md)
- [Categorias](./docs/categories.md)
- [Contas e Pagamentos](./docs/accounts.md)
- [Dashboard](./docs/dashboard.md)
- [Segurança](./docs/security.md)
- [Deployment](./docs/deployment.md)

## 🧪 Testes

```bash
# Backend - Testes unitários
cd backend
npm run test

# Backend - Cobertura
npm run test:cov

# Backend - Testes E2E
npm run test:e2e
```

## 🛠️ Comandos Úteis

### Backend

```bash
cd backend

# Desenvolvimento
npm run start:dev

# Build para produção
npm run build

# Linting
npm run lint

# Migrations
npm run migration:run
npm run migration:revert
npm run migration:generate
```

### Frontend

```bash
cd frontend

# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Linting
npm run lint
```

### Docker

```bash
# Iniciar todos os serviços
docker-compose up -d

# Parar todos os serviços
docker-compose down

# Ver logs
docker-compose logs -f

# Limpar volumes (cuidado: deleta dados!)
docker-compose down -v
```

## 🗄️ Variáveis de Ambiente

Copie `.env.example` para `.env` e configure:

```bash
cp .env.example .env
```

Principais variáveis:
- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`: Conexão com PostgreSQL
- `JWT_SECRET`, `JWT_REFRESH_SECRET`: Chaves para tokens JWT
- `NODE_ENV`: development, staging, production
- `CORS_ORIGIN`: URL permitida para CORS

## 📈 Fases de Desenvolvimento

- [x] **FASE 0**: Análise & Decisões
- [x] **FASE 1**: Fundação (setup, Docker, estrutura)
- [x] **FASE 2**: Autenticação (cadastro, login, segurança)
- [x] **FASE 3**: Usuários (perfil, configurações)
- [x] **FASE 4**: Categorias (CRUD)
- [x] **FASE 5**: Contas (variáveis, fixas, parceladas)
- [x] **FASE 6**: Dashboard (KPIs, gráficos)
- [ ] **FASE 7**: Relatórios (mensal, anual, customizado)
- [ ] **FASE 8**: Previsões (projeções financeiras)
- [ ] **FASE 9**: Notificações (internas)
- [ ] **FASE 10**: Calendário financeiro
- [ ] **FASE 11**: UX/UI & Responsividade
- [ ] **FASE 12**: Testes abrangentes
- [ ] **FASE 13**: Produção & CI/CD

## 🤝 Contribuindo

1. Crie uma branch para a sua feature
2. Commit suas mudanças
3. Push para a branch
4. Abra um Pull Request

## 📝 Licença

MIT

## 👥 Autores

- Finora Team

---

**Status**: Em desenvolvimento 🚧
**Versão**: 0.6.0
**Última atualização**: 2026-08-17
