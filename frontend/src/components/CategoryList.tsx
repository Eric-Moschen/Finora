import React from 'react';
import { Avatar, Box, Checkbox, IconButton, List, ListItem, ListItemText, Tooltip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { Category } from '../services/categories';

type Props = {
  items: Category[];
  selectedIds: string[];
  onEdit: (cat: Category) => void;
  onDelete: (id: string) => Promise<void>;
  onToggleSelect: (id: string) => void;
};

export default function CategoryList({ items, selectedIds, onEdit, onDelete, onToggleSelect }: Props) {
  return (
    <Box>
      <List>
        {items.map((category) => {
          const selected = selectedIds.includes(category.id);

          return (
            <ListItem
              key={category.id}
              secondaryAction={
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <Tooltip title="Editar">
                    <IconButton edge="end" aria-label="editar" onClick={() => onEdit(category)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Deletar">
                    <IconButton edge="end" aria-label="deletar" onClick={() => onDelete(category.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              }
            >
              <Checkbox
                edge="start"
                checked={selected}
                onChange={() => onToggleSelect(category.id)}
                inputProps={{ 'aria-label': `selecionar ${category.name}` }}
              />
              <Avatar sx={{ bgcolor: category.color || undefined, mr: 2 }}>
                {category.icon ? category.icon.charAt(0) : category.name.charAt(0)}
              </Avatar>
              <ListItemText primary={category.name} secondary={category.description} />
            </ListItem>
          );
        })}
      </List>
    </Box>
  );
}
