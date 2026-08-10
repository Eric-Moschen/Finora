# Categories - Fase 4

## Visão geral
CRUD de categorias com isolamento por usuário. Cada usuário tem suas próprias categorias; nomes devem ser únicos por usuário.

## Endpoints

### Listar categorias
GET /api/categories
Authorization: Bearer <accessToken>

Response 200: Array de categorias ordenadas por nome

### Obter categoria
GET /api/categories/:id
Authorization: Bearer <accessToken>

Response 200: Categoria específica do usuário

### Criar categoria
POST /api/categories
Authorization: Bearer <accessToken>
Content-Type: application/json

Body:
{
  "name": "Alimentação",
  "color": "#FF9900",
  "icon": "utensils",
  "description": "Gastos com alimentação"
}

Response 201: Categoria criada

### Atualizar categoria
PATCH /api/categories/:id
Authorization: Bearer <accessToken>
Content-Type: application/json

Body: campos parciais de CreateCategoryDto

Response 200: Categoria atualizada

### Deletar categoria (soft delete)
DELETE /api/categories/:id
Authorization: Bearer <accessToken>

Response 204: Nenhum conteúdo

## Validações
- name: obrigatório, 3-100 caracteres, único por usuário
- color: opcional, formato hex `#RRGGBB`
- icon: opcional, string até 100 chars
- description: opcional, até 1000 chars

## Observações
- Soft delete é utilizado (deletedAt)
- Ao remover categoria, contas existentes não são automaticamente alteradas; isso será tratado em fases posteriores (FASE 5)
