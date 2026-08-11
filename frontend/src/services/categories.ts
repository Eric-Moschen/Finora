export interface Category {
  id: string;
  userId?: string;
  name: string;
  color?: string | null;
  icon?: string | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type CategoryPayload = Pick<Category, 'name'> &
  Partial<Pick<Category, 'color' | 'icon' | 'description'>>;

const API_ROOT = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '');
const API_BASE = `${API_ROOT}/categories`;

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('accessToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function listCategories(): Promise<Category[]> {
  const res = await fetch(API_BASE, { headers: { ...authHeaders() } });
  if (!res.ok) throw new Error(await getErrorMessage(res, 'Falha ao listar categorias'));
  return res.json();
}

export async function getCategory(id: string): Promise<Category> {
  const res = await fetch(`${API_BASE}/${id}`, { headers: { ...authHeaders() } });
  if (!res.ok) throw new Error(await getErrorMessage(res, 'Falha ao carregar categoria'));
  return res.json();
}

export async function createCategory(payload: CategoryPayload): Promise<Category> {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await getErrorMessage(res, 'Falha ao criar categoria'));
  return res.json();
}

export async function updateCategory(id: string, payload: Partial<CategoryPayload>): Promise<Category> {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await getErrorMessage(res, 'Falha ao atualizar categoria'));
  return res.json();
}

export async function deleteCategory(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
    headers: { ...authHeaders() },
  });
  if (!res.ok) throw new Error(await getErrorMessage(res, 'Falha ao deletar categoria'));
}

export async function bulkDeleteCategories(categoryIds: string[]): Promise<{ deletedCount: number }> {
  const res = await fetch(`${API_BASE}/bulk`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ categoryIds }),
  });
  if (!res.ok) throw new Error(await getErrorMessage(res, 'Falha ao deletar categorias'));
  return res.json();
}

async function getErrorMessage(res: Response, fallback: string): Promise<string> {
  const text = await res.text();

  if (!text) {
    return fallback;
  }

  try {
    const data = JSON.parse(text);
    if (Array.isArray(data.message)) {
      return data.message.join(', ');
    }
    return data.message || data.error || fallback;
  } catch {
    return text;
  }
}
