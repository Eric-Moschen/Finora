# 📋 Roadmap do Finora - Gerenciador Financeiro Pessoal

## ✅ FASES COMPLETADAS

### FASE 1: Fundação e Setup (100%)
- [x] Estrutura de projeto NestJS + React + PostgreSQL
- [x] Docker Compose com hot reload
- [x] Variáveis de ambiente (.env)
- [x] TypeORM com migrations
- [x] Database schema base (users)

### FASE 2: Autenticação (100%)
- [x] JwtModule com access/refresh tokens
- [x] Estratégia Passport
- [x] Endpoints de login/logout
- [x] Registro com validação
- [x] Refresh token rotation
- [x] Password reset flow
- [x] Audit logging de segurança

### FASE 3: Gerenciamento de Usuários (100%)
- [x] Atualização de perfil
- [x] Upload de avatar (5MB, jpg/png/webp)
- [x] Gerenciamento de preferências de notificação
- [x] Mudança segura de senha (revoga todos tokens)
- [x] OwnershipGuard para proteção de dados
- [x] Auditoria completa com IP/User-Agent
- [x] Testes e documentação

---

## 🚀 PRÓXIMAS FASES

### FASE 4: Categorias (100%)
**Objetivo**: CRUD de categorias com isolamento por usuário

**Tasks**:
- [x] Entity: Category (id, userId FK, name, color, icon, description, createdAt)
- [x] Migration SQL para criar tabela
- [x] DTOs: CreateCategoryDto, UpdateCategoryDto, BulkDeleteCategoriesDto
- [x] CategoriesService:
  - [x] create(userId, dto)
  - [x] findAll(userId) - apenas categorias do usuário
  - [x] findOne(userId, categoryId)
  - [x] update(userId, categoryId, dto)
  - [x] delete(userId, categoryId)
  - [x] bulkDelete(userId, categoryIds) - para deletar múltiplas
- [x] CategoriesController com endpoints:
  - [x] GET /api/categories
  - [x] GET /api/categories/:id
  - [x] POST /api/categories
  - [x] PATCH /api/categories/:id
  - [x] DELETE /api/categories/:id
  - [x] DELETE /api/categories/bulk
- [x] Validações:
  - [x] Nome único por usuário
  - [x] Comprimento: 3-50 caracteres
  - [x] Color: validação hex
- [x] Categoria "Sem Categoria" padrão ao criar usuário
- [x] Testes e documentação

**Bloqueadores**: Nenhum

---

### FASE 5: Contas (100%)
**Objetivo**: Criar diferentes tipos de contas com rastreamento de pagamentos

**Types de Conta**:
1. **Fixed** - Contas com pagamentos fixos (aluguel, assinatura)
2. **Variable** - Contas com valores variáveis (alimentação, transporte)
3. **Installment** - Parcelado (carro, móvel)

**Tasks**:
- [x] Entity: Account
  ```
  id, userId FK, categoryId FK, name, type (FIXED/VARIABLE/INSTALLMENT),
  description, initialValue, currentBalance, status (ACTIVE/PAUSED/CLOSED),
  color, createdAt, updatedAt, deletedAt
  ```

- [x] Entity: Payment
  ```
  id, accountId FK, date, amount, method (DEBIT/CREDIT/TRANSFER/CASH),
  status (PENDING/PAID/OVERDUE), notes, createdAt, updatedAt
  ```

- [x] DTOs:
  - [x] CreateAccountDto (type, categoryId, name, description, initialValue)
  - [x] UpdateAccountDto
  - [x] CreatePaymentDto (date, amount, method, status)
  - [x] UpdatePaymentDto
  - [x] AccountFiltersDto, PaymentFiltersDto, UpdateAccountStatusDto

- [x] AccountsService:
  - [x] create(userId, dto)
  - [x] findAll(userId, filters) - com paginacao
  - [x] findOne(userId, accountId)
  - [x] update(userId, accountId, dto)
  - [x] updateStatus(userId, accountId, status)
  - [x] getBalance(userId, accountId)

- [x] PaymentsService:
  - [x] recordPayment(userId, accountId, dto)
  - [x] getPaymentsByAccount(userId, accountId, dateRange)
  - [x] updatePayment(userId, paymentId, dto)
  - [x] deletePayment(userId, paymentId)

- [x] Controllers com endpoints:
  - [x] GET /api/accounts
  - [x] POST /api/accounts
  - [x] GET /api/accounts/:id
  - [x] PATCH /api/accounts/:id
  - [x] PATCH /api/accounts/:id/status
  - [x] GET /api/accounts/:id/balance
  - [x] POST /api/accounts/:id/payments
  - [x] GET /api/accounts/:id/payments
  - [x] PATCH /api/payments/:id
  - [x] DELETE /api/payments/:id

- [x] Validacoes:
  - [x] Saldo nunca negativo em contas variaveis
  - [x] Data de pagamento nao pode ser futura (exceto agendamentos)
  - [x] Valor deve ser positivo
  
- [x] Testes e documentacao

**Bloqueadores**: FASE 4 (categorias) - concluida

---

### FASE 6: Dashboard (Backend + Frontend inicial concluido)
**Objetivo**: KPIs e visualização de dados

**Features**:
- [x] Total de gastos (mês atual)
- [x] Gasto por categoria (top 5)
- [x] Contas por status
- [x] Próximas contas a vencer
- [x] Saldo disponível
- [x] Gráficos:
  - [x] Pizza: gastos por categoria
  - [x] Linha: evolução de gastos (últimos 6 meses)
  - [x] Barra: contas por tipo
  - [x] Barra: contas por status

**Tasks**:
- [ ] Entity: Dashboard (cache de KPIs) - adiado; cache Redis opcional na fase 13+
- [x] DashboardService:
  - [x] getTotals(userId)
  - [x] getMonthlyTrend(userId, months)
  - [x] getExpensesByCategory(userId)
  - [x] getUpcomingAccounts(userId)
  - [x] getAccountsByStatus(userId)
  - [x] getAccountsByType(userId)
  
- [x] DashboardController (GET /api/dashboard/*)
- [x] Frontend com React + Recharts/Chart.js
- [ ] Cache com Redis (opcional para fase 13+)

**Bloqueadores**: FASE 5 (contas)

---

### FASE 7: Relatórios (2-3 dias)
**Objetivo**: Exportar dados e gerar relatórios

**Features**:
- [ ] Relatório por período customizado
- [ ] Relatório por categoria
- [ ] Filtros: data inicio/fim, categorias, tipo de conta
- [ ] Exportar: PDF, CSV, Excel
- [ ] Resumo: total por período, média, comparação com período anterior

**Tasks**:
- [ ] Entity: Report (cache de relatórios)
- [ ] ReportsService com query builder otimizado
- [ ] Integrar: pdfkit (PDF), papaparse (CSV), exceljs (Excel)
- [ ] ReportsController
- [ ] Frontend com filtros e download

**Bloqueadores**: FASE 5 (contas)

---

### FASE 8: Previsões (2-3 dias)
**Objetivo**: Prever gastos futuros

**Algoritmo**:
1. Contas Fixed: repetir conforme frequência
2. Contas Variable: média histórica + margem
3. Contas Installment: saldo parcelado

**Tasks**:
- [ ] Entity: Forecast (id, userId FK, month, predictedTotal, confidenceScore)
- [ ] ForecastService:
  - [ ] generateForecast(userId, months)
  - [ ] getFixed(userId, months)
  - [ ] getVariable(userId, months) - média
  - [ ] getInstallments(userId, months)
  
- [ ] Cache forecast mensalmente
- [ ] ForecastController
- [ ] Frontend com projeção

**Bloqueadores**: FASE 5 (contas)

---

### FASE 9: Notificações (2 dias)
**Objetivo**: Alertar usuário de eventos

**Tipos de Notificação**:
- Conta próxima de vencer (3 dias)
- Conta vencida
- Gasto excedeu orçamento
- Mudança de senha
- Login em novo dispositivo

**Tasks**:
- [ ] Entity: Notification (id, userId FK, type, message, read, createdAt)
- [ ] NotificationsService:
  - [ ] create(userId, type, message)
  - [ ] mark Read(userId, notificationId)
  - [ ] getUnread(userId)

- [ ] Scheduled Job (cada 6 horas):
  - [ ] Verificar contas vencendo
  - [ ] Gerar notificações
  
- [ ] NotificationsController
- [ ] WebSocket para real-time (fase 11+)
- [ ] Integração com Email/Push (fase 13+)

**Bloqueadores**: FASE 5 (contas)

---

### FASE 10: Calendário (1-2 dias)
**Objetivo**: Visualizar contas em calendário

**Features**:
- [ ] Calendário mensal com contas marcadas
- [ ] Drag & drop para mover data de pagamento
- [ ] Click para detalhes da conta
- [ ] Cores por categoria

**Tasks**:
- [ ] CalendarService (query contas por mês)
- [ ] CalendarController
- [ ] Frontend com React Big Calendar ou FullCalendar

**Bloqueadores**: FASE 5 (contas)

---

### FASE 11: UX/UI (3-4 dias)
**Objetivo**: Design system e responsividade

**Tasks**:
- [ ] Design System: cores, tipografia, componentes reutilizáveis
- [ ] Material-UI ou Tailwind setup completo
- [ ] Layout responsivo (mobile-first)
- [ ] Temas: light/dark mode
- [ ] Accessibility: WCAG 2.1 AA
- [ ] Loading states e skeleton screens
- [ ] Error handling e toasts
- [ ] Componentes:
  - [ ] DataTable com paginação/sorting
  - [ ] Modal/Drawer reutilizável
  - [ ] Form builder com validações
  - [ ] Charts responsivos

**Bloqueadores**: FASE 6+ (features implementadas)

---

### FASE 12: Testes (3-4 dias)
**Objetivo**: Cobertura >80% com unit e e2e

**Tasks**:
- [ ] Unit tests:
  - [ ] Todos os services (80%+ coverage)
  - [ ] Validações de DTOs
  - [ ] Guards e middleware
  
- [ ] E2E tests:
  - [ ] Auth flow (login/logout/refresh)
  - [ ] CRUD de categorias
  - [ ] Contas com pagamentos
  - [ ] Relatórios
  
- [ ] Integration tests:
  - [ ] Database transactions
  - [ ] Auditoria
  - [ ] Notificações

- [ ] Performance tests:
  - [ ] Query optimization
  - [ ] Bulk operations

**Bloqueadores**: FASE 11 (features estáveis)

---

### FASE 13: Produção (2-3 dias)
**Objetivo**: Deploy e monitoramento

**Tasks**:
- [ ] CI/CD:
  - [ ] GitHub Actions: lint, test, build
  - [ ] Auto-deploy em staging
  - [ ] Manual deploy em production

- [ ] Environment:
  - [ ] Secrets management
  - [ ] Database migrations auto
  - [ ] Backup strategy

- [ ] Monitoring:
  - [ ] Logs centralizados (Winston + ELK)
  - [ ] Error tracking (Sentry)
  - [ ] Performance monitoring (DataDog/New Relic)
  - [ ] Alertas

- [ ] Email notifications (Nodemailer + templates)

- [ ] S3 para uploads de avatar

- [ ] Documentação README e wiki

**Bloqueadores**: Nenhum (executar em paralelo)

---

## 📊 Timeline Estimada

| Fase | Descrição | Dias | Cumulative |
|------|-----------|------|-----------|
| 1    | Fundação  | 2    | 2         |
| 2    | Auth      | 2    | 4         |
| 3    | Usuários  | 1.5  | 5.5       |
| **4**    | **Categorias**  | **2.5**  | **8**     |
| **5**    | **Contas**      | **3.5**  | **11.5**  |
| **6**    | **Dashboard**   | **2.5**  | **14**    |
| **7**    | **Relatórios**  | **2.5**  | **16.5**  |
| **8**    | **Previsões**   | **2.5**  | **19**    |
| **9**    | **Notificações**| **2**    | **21**    |
| **10**   | **Calendário**  | **1.5**  | **22.5**  |
| **11**   | **UX/UI**       | **3.5**  | **26**    |
| **12**   | **Testes**      | **3.5**  | **29.5**  |
| **13**   | **Produção**    | **2.5**  | **32**    |

**Total**: ~32 dias (5-6 semanas com 1 dev full-time)

---

## 🛠️ Tech Stack Confirmado

- **Backend**: NestJS + TypeORM + PostgreSQL
- **Frontend**: React + TypeScript + Material-UI
- **Auth**: JWT + Refresh Tokens + Passport
- **File Upload**: Multer + local storage (S3 em fase 13)
- **Validation**: class-validator + class-transformer
- **Testing**: Jest + Supertest
- **Documentation**: OpenAPI/Swagger
- **Docker**: Docker Compose para dev

---

## 🔐 Requisitos de Segurança

- ✅ HTTPS only (produção)
- ✅ CORS configurado
- ✅ Rate limiting
- ✅ SQL injection prevention (TypeORM)
- ✅ XSS protection
- ✅ CSRF tokens (em forms)
- ✅ Password hashing (Argon2)
- ✅ Audit logging
- ✅ Soft delete para GDPR
- ✅ Token revocation

---

## 📝 Notas

- Cada fase começa quando a anterior está 100% completa
- Testes são incluídos em cada fase, não deixar para o final
- Documentação é mantida atualizada
- PRs são pequenas e focadas por feature
- Commits seguem conventional commits

---

**Versão**: 0.6.0  
**Última atualização**: 2026-08-17  
**Status**: Fase 6 core concluida | Pronto para Fase 7
