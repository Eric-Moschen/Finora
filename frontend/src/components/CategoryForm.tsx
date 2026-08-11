import React, { useEffect, useState } from 'react';
import { Box, Button, TextField } from '@mui/material';
import { CategoryPayload } from '../services/categories';

type Props = {
  initial?: Partial<CategoryPayload>;
  onCancel?: () => void;
  onSave: (payload: CategoryPayload) => Promise<void>;
};

export default function CategoryForm({ initial = {}, onCancel, onSave }: Props) {
  const [name, setName] = useState(initial.name ?? '');
  const [color, setColor] = useState(initial.color ?? '');
  const [icon, setIcon] = useState(initial.icon ?? '');
  const [description, setDescription] = useState(initial.description ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(initial.name ?? '');
    setColor(initial.color ?? '');
    setIcon(initial.icon ?? '');
    setDescription(initial.description ?? '');
  }, [initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedColor = color.trim();
    const trimmedIcon = icon.trim();
    const trimmedDescription = description.trim();

    if (trimmedName.length < 3) return setError('Nome deve ter ao menos 3 caracteres');
    if (trimmedName.length > 50) return setError('Nome deve ter no maximo 50 caracteres');
    if (trimmedColor && !/^#([0-9A-Fa-f]{6})$/.test(trimmedColor)) {
      return setError('Cor deve estar no formato #RRGGBB');
    }

    try {
      setSaving(true);
      await onSave({
        name: trimmedName,
        color: trimmedColor || undefined,
        icon: trimmedIcon || undefined,
        description: trimmedDescription || undefined,
      });
      setName('');
      setColor('');
      setIcon('');
      setDescription('');
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <TextField label="Nome" value={name} onChange={(e) => setName(e.target.value)} inputProps={{ maxLength: 50 }} required />
      <TextField label="Cor" type="color" value={color || '#1976d2'} onChange={(e) => setColor(e.target.value)} />
      <TextField label="Icone" value={icon} onChange={(e) => setIcon(e.target.value)} inputProps={{ maxLength: 100 }} />
      <TextField label="Descricao" value={description} onChange={(e) => setDescription(e.target.value)} multiline rows={3} inputProps={{ maxLength: 1000 }} />
      {error && <Box color="error.main">{error}</Box>}
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
        {onCancel && <Button variant="outlined" onClick={onCancel}>Cancelar</Button>}
      </Box>
    </Box>
  );
}
