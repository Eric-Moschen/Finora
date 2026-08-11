# Categories - Fase 4

## Visao geral
CRUD de categorias com isolamento por usuario. Cada usuario tem suas proprias categorias; nomes devem ser unicos por usuario entre categorias ativas.

Ao registrar um novo usuario, o sistema cria automaticamente a categoria padrao `Sem Categoria`.

## Endpoints

### Listar categorias
GET /api/categories
Authorization: Bearer <accessToken>

Response 200: Array de categorias ordenadas por nome

### Obter categoria
GET /api/categories/:id
Authorization: Bearer <accessToken>

Response 200: Categoria especifica do usuario

### Criar categoria
POST /api/categories
Authorization: Bearer <accessToken>
Content-Type: application/json

Body:
{
  "name": "Alimentacao",
  "color": "#FF9900",
  "icon": "utensils",
  "description": "Gastos com alimentacao"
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

Response 204: Nenhum conteudo

### Deletar categorias em lote (soft delete)
DELETE /api/categories/bulk
Authorization: Bearer <accessToken>
Content-Type: application/json

Body:
{
  "categoryIds": [
    "223e4567-e89b-42d3-a456-426614174000",
    "323e4567-e89b-42d3-a456-426614174000"
  ]
}

Response 200:
{
  "deletedCount": 2
}

## Validacoes
- name: obrigatorio, 3-50 caracteres, unico por usuario entre categorias ativas
- color: opcional, formato hex `#RRGGBB`
- icon: opcional, string ate 100 chars
- description: opcional, ate 1000 chars
- categoryIds: array obrigatorio de UUIDs v4 unicos no delete em lote

## Observacoes
- Soft delete e utilizado (`deletedAt`)
- Categorias de outros usuarios nunca sao retornadas, atualizadas ou removidas
- Ao remover categoria, contas existentes nao sao automaticamente alteradas; isso sera tratado em fases posteriores (Fase 5)
