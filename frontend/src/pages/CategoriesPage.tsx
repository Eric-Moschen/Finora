import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button, Checkbox, Container, FormControlLabel, Paper, Typography } from '@mui/material';
import CategoryForm from '../components/CategoryForm';
import CategoryList from '../components/CategoryList';
import * as api from '../services/categories';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<api.Category[]>([]);
  const [editing, setEditing] = useState<api.Category | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allSelected = useMemo(
    () => categories.length > 0 && selectedIds.length === categories.length,
    [categories.length, selectedIds.length],
  );

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listCategories();
      setCategories(data);
      setSelectedIds((current) => current.filter((id) => data.some((category) => category.id === id)));
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar categorias');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(payload: api.CategoryPayload) {
    await api.createCategory(payload);
    await load();
  }

  async function handleUpdate(payload: api.CategoryPayload) {
    if (!editing) return;
    await api.updateCategory(editing.id, payload);
    setEditing(null);
    await load();
  }

  async function handleDelete(id: string) {
    if (!confirm('Confirmar remocao da categoria?')) return;
    await api.deleteCategory(id);
    setSelectedIds((current) => current.filter((selectedId) => selectedId !== id));
    await load();
  }

  async function handleBulkDelete() {
    if (selectedIds.length === 0) return;
    if (!confirm(`Confirmar remocao de ${selectedIds.length} categoria(s)?`)) return;

    try {
      await api.bulkDeleteCategories(selectedIds);
      setSelectedIds([]);
      setEditing(null);
      await load();
    } catch (err: any) {
      setError(err.message || 'Erro ao deletar categorias');
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id],
    );
  }

  function toggleSelectAll() {
    setSelectedIds(allSelected ? [] : categories.map((category) => category.id));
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
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 1 }}>
            <Typography variant="h6">Suas categorias</Typography>
            <Button variant="outlined" color="error" disabled={selectedIds.length === 0} onClick={handleBulkDelete}>
              Deletar selecionadas
            </Button>
          </Box>

          {categories.length > 0 && (
            <FormControlLabel
              control={<Checkbox checked={allSelected} indeterminate={selectedIds.length > 0 && !allSelected} onChange={toggleSelectAll} />}
              label="Selecionar todas"
            />
          )}

          {loading ? (
            <div>Carregando...</div>
          ) : (
            <CategoryList
              items={categories}
              selectedIds={selectedIds}
              onEdit={(category) => setEditing(category)}
              onDelete={handleDelete}
              onToggleSelect={toggleSelect}
            />
          )}

          {categories.length === 0 && !loading && <Box sx={{ mt: 1 }}>Nenhuma categoria cadastrada.</Box>}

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
