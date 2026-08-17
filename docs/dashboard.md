# Dashboard - Fase 6

## Visao geral
Dashboard financeiro com KPIs do mes atual, distribuicao de gastos e acompanhamento de contas pendentes.

Os dados sao sempre filtrados pelo usuario autenticado via relacionamento `payment -> account -> userId`.

## KPIs
- Gastos do mes: soma de pagamentos `PAID` no mes atual.
- Saldo disponivel: soma de `currentBalance` das contas `ACTIVE`.
- Pagamentos pendentes: quantidade de pagamentos `PENDING`.
- Pagamentos vencidos: quantidade de pagamentos `OVERDUE`.

## Graficos
- Pizza: top categorias por gasto pago no mes atual.
- Linha: evolucao de gastos pagos nos ultimos meses.
- Barra: contas por tipo (`FIXED`, `VARIABLE`, `INSTALLMENT`).
- Barra: contas por status (`ACTIVE`, `PAUSED`, `CLOSED`).

## Endpoints

### Resumo consolidado
GET /api/dashboard/summary
Authorization: Bearer <accessToken>

Response 200:
{
  "totals": {
    "monthlyExpenses": 1250.5,
    "availableBalance": 3000,
    "pendingPayments": 4,
    "overduePayments": 1
  },
  "expensesByCategory": [],
  "accountsByStatus": [],
  "accountsByType": [],
  "monthlyTrend": [],
  "upcomingAccounts": []
}

### Totais
GET /api/dashboard/totals
Authorization: Bearer <accessToken>

### Gastos por categoria
GET /api/dashboard/expenses-by-category?limit=5
Authorization: Bearer <accessToken>

Query params opcionais:
- `limit` (default: 5, max: 20)

### Contas por status
GET /api/dashboard/accounts-by-status
Authorization: Bearer <accessToken>

### Contas por tipo
GET /api/dashboard/accounts-by-type
Authorization: Bearer <accessToken>

### Evolucao mensal
GET /api/dashboard/monthly-trend?months=6
Authorization: Bearer <accessToken>

Query params opcionais:
- `months` (default: 6, max: 24)

### Proximas contas a vencer
GET /api/dashboard/upcoming-accounts?days=30
Authorization: Bearer <accessToken>

Query params opcionais:
- `days` (default: 30, max: 365)

## Frontend
- Rota: `/dashboard`
- Service: `frontend/src/services/dashboard.ts`
- Pagina: `frontend/src/pages/DashboardPage.tsx`
- Graficos: Recharts
