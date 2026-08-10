export interface Category {
  id: string;
  name: string;
  color?: string | null;
  icon?: string | null;
  description?: string | null;
}

const API_BASE = '/api/categories';

function authHeaders() {
  const token = localStorage.getItem('accessToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function listCategories(): Promise<Category[]> {
  const res = await fetch(API_BASE, { headers: { ...authHeaders() } });
  if (!res.ok) throw new Error('Falha ao listar categorias');
  return res.json();
}

export async function createCategory(payload: Partial<Category>): Promise<Category> {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Falha ao criar categoria');
  }
  return res.json();
}

export async function updateCategory(id: string, payload: Partial<Category>): Promise<Category> {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Falha ao atualizar categoria');
  }
  return res.json();
}

export async function deleteCategory(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
    headers: { ...authHeaders() },
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Falha ao deletar categoria');
  }
}
