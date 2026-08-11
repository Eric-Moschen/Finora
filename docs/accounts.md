# Accounts and Payments - Fase 5

## Visao geral
Contas representam agrupadores financeiros do usuario e podem ser `FIXED`, `VARIABLE` ou `INSTALLMENT`. Cada conta pertence a uma categoria do mesmo usuario.

Pagamentos pertencem a uma conta. Pagamentos com status `PAID` reduzem o saldo atual da conta; ao editar ou remover pagamentos pagos, o saldo e recalculado pelo delta da operacao.

## Regras
- Conta so pode usar categoria pertencente ao usuario autenticado.
- Conta variavel (`VARIABLE`) nunca pode ficar com saldo negativo.
- Pagamento deve ter valor positivo.
- Pagamento futuro so e permitido quando o status e `PENDING`.
- Contas e pagamentos de outros usuarios retornam `404`.

## Account types
- `FIXED`
- `VARIABLE`
- `INSTALLMENT`

## Account statuses
- `ACTIVE`
- `PAUSED`
- `CLOSED`

## Payment methods
- `DEBIT`
- `CREDIT`
- `TRANSFER`
- `CASH`

## Payment statuses
- `PENDING`
- `PAID`
- `OVERDUE`

## Endpoints

### Listar contas
GET /api/accounts
Authorization: Bearer <accessToken>

Query params opcionais:
- `type`
- `status`
- `categoryId`
- `page` (default: 1)
- `limit` (default: 20, max: 100)

Response 200:
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 0
  }
}

### Criar conta
POST /api/accounts
Authorization: Bearer <accessToken>
Content-Type: application/json

Body:
{
  "type": "VARIABLE",
  "categoryId": "223e4567-e89b-42d3-a456-426614174000",
  "name": "Mercado",
  "description": "Gastos variaveis de supermercado",
  "initialValue": 500,
  "color": "#1976D2"
}

Response 201: Conta criada com `currentBalance` igual a `initialValue`.

### Obter conta
GET /api/accounts/:id
Authorization: Bearer <accessToken>

Response 200: Conta do usuario.

### Atualizar conta
PATCH /api/accounts/:id
Authorization: Bearer <accessToken>
Content-Type: application/json

Body: campos parciais de CreateAccountDto.

Response 200: Conta atualizada.

### Atualizar status da conta
PATCH /api/accounts/:id/status
Authorization: Bearer <accessToken>
Content-Type: application/json

Body:
{
  "status": "PAUSED"
}

### Consultar saldo
GET /api/accounts/:id/balance
Authorization: Bearer <accessToken>

Response 200:
{
  "accountId": "323e4567-e89b-42d3-a456-426614174000",
  "currentBalance": 350,
  "status": "ACTIVE"
}

### Registrar pagamento
POST /api/accounts/:id/payments
Authorization: Bearer <accessToken>
Content-Type: application/json

Body:
{
  "date": "2026-08-10",
  "amount": 150,
  "method": "DEBIT",
  "status": "PAID",
  "notes": "Compra semanal"
}

Response 201: Pagamento criado.

### Listar pagamentos da conta
GET /api/accounts/:id/payments
Authorization: Bearer <accessToken>

Query params opcionais:
- `startDate`
- `endDate`
- `status`

Response 200: Array de pagamentos ordenados por data desc.

### Atualizar pagamento
PATCH /api/payments/:id
Authorization: Bearer <accessToken>
Content-Type: application/json

Body: campos parciais de CreatePaymentDto.

Response 200: Pagamento atualizado.

### Deletar pagamento
DELETE /api/payments/:id
Authorization: Bearer <accessToken>

Response 204: Nenhum conteudo.
