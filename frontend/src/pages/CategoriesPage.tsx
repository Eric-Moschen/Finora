import React, { useEffect, useState } from 'react';
import { Container, Box, Typography, Paper } from '@mui/material';
import CategoryForm from '../components/CategoryForm';
import CategoryList from '../components/CategoryList';
import * as api from '../services/categories';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<api.Category[]>([]);
  const [editing, setEditing] = useState<api.Category | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listCategories();
      setCategories(data);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar categorias');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(payload: Partial<api.Category>) {
    await api.createCategory(payload);
    await load();
  }

  async function handleUpdate(payload: Partial<api.Category>) {
    if (!editing) return;
    await api.updateCategory(editing.id, payload);
    setEditing(null);
    await load();
  }

  async function handleDelete(id: string) {
    if (!confirm('Confirmar remoção da categoria?')) return;
    await api.deleteCategory(id);
    await load();
  }

  return (
    <Container>
      <Box sx={{ mt: 4 }}>
        <Typography variant="h4">Categorias</Typography>
        <Paper sx={{ p: 2, mt: 2 }}>
          <Typography variant="h6">Criar nova categoria</Typography>
          <CategoryForm onSave={handleCreate} />
        </Paper>

        <Paper sx={{ p: 2, mt: 2 }}>
          <Typography variant="h6">Suas categorias</Typography>
          {loading ? <div>Carregando...</div> : <CategoryList items={categories} onEdit={(c) => setEditing(c)} onDelete={handleDelete} />}
          {editing && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6">Editando: {editing.name}</Typography>
              <CategoryForm initial={editing} onCancel={() => setEditing(null)} onSave={handleUpdate} />
            </Box>
          )}
          {error && <Box color="error.main">{error}</Box>}
        </Paper>
      </Box>
    </Container>
  );
}
