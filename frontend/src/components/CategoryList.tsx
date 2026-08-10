import React from 'react';
import { Box, List, ListItem, ListItemText, IconButton, Avatar } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { Category } from '../services/categories';

type Props = {
  items: Category[];
  onEdit: (cat: Category) => void;
  onDelete: (id: string) => Promise<void>;
};

export default function CategoryList({ items, onEdit, onDelete }: Props) {
  return (
    <Box>
      <List>
        {items.map((c) => (
          <ListItem key={c.id} secondaryAction={
            <>
              <IconButton edge="end" aria-label="edit" onClick={() => onEdit(c)}>
                <EditIcon />
              </IconButton>
              <IconButton edge="end" aria-label="delete" onClick={() => onDelete(c.id)}>
                <DeleteIcon />
              </IconButton>
            </>
          }>
            <Avatar sx={{ bgcolor: c.color || undefined, mr: 2 }}>{c.icon ? c.icon.charAt(0) : c.name.charAt(0)}</Avatar>
            <ListItemText primary={c.name} secondary={c.description} />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
