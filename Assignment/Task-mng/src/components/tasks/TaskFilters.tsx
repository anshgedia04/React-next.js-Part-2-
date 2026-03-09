'use client';

import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  SelectChangeEvent,
} from '@mui/material';
import { Clear } from '@mui/icons-material';
import { TaskStatus } from '@/types';

interface TaskFiltersProps {
  status: TaskStatus | '';
  onStatusChange: (status: TaskStatus | '') => void;
  onClear: () => void;
}

const statusOptions: { value: TaskStatus | ''; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

export function TaskFilters({ status, onStatusChange, onClear }: TaskFiltersProps) {
  const handleStatusChange = (event: SelectChangeEvent<string>) => {
    onStatusChange(event.target.value as TaskStatus | '');
  };

  const hasFilters = status !== '';

  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Status</InputLabel>
        <Select
          value={status}
          label="Status"
          onChange={handleStatusChange}
        >
          {statusOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {hasFilters && (
        <Button
          size="small"
          startIcon={<Clear />}
          onClick={onClear}
          color="inherit"
        >
          Clear Filters
        </Button>
      )}
    </Box>
  );
}
