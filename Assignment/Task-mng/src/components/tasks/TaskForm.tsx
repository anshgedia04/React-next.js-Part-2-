'use client';

import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  CircularProgress,
  Alert,
  Autocomplete,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { taskSchema, TaskSchemaData } from '@/lib/validations/taskSchema';
import { Task, TaskStatus } from '@/types';
import { auth } from '@/lib/firebase/config';

interface TaskFormProps {
  task?: Task;
  onSubmit: (data: TaskSchemaData) => Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
}

interface UserOption {
  uid: string;
  email: string;
  displayName?: string;
}

const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

export function TaskForm({ task, onSubmit, onCancel, loading = false }: TaskFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskSchemaData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      status: task?.status || 'todo',
      dueDate: task?.dueDate?.toDate?.() || new Date(Date.now() + 24 * 60 * 60 * 1000),
      assignedTo: task?.assignedTo || undefined,
    },
  });

  useEffect(() => {
    // Wait for Firebase auth to be ready, then fetch users
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (!firebaseUser) {
        setLoadingUsers(false);
        return;
      }
      try {
        const token = await firebaseUser.getIdToken();
        const res = await fetch('/api/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch users');
        const data = await res.json();
        setUsers(data.users || []);
      } catch (err) {
        console.error('Error fetching users:', err);
      } finally {
        setLoadingUsers(false);
      }
    });

    return () => unsubscribe();
  }, []);


  const handleFormSubmit = async (data: TaskSchemaData) => {
    setError(null);
    try {
      await onSubmit(data);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box
        component="form"
        onSubmit={handleSubmit(handleFormSubmit)}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Controller
          name="title"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Title"
              fullWidth
              error={!!errors.title}
              helperText={errors.title?.message}
              disabled={loading}
            />
          )}
        />

        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Description"
              fullWidth
              multiline
              rows={4}
              error={!!errors.description}
              helperText={errors.description?.message}
              disabled={loading}
            />
          )}
        />

        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              label="Status"
              fullWidth
              error={!!errors.status}
              helperText={errors.status?.message}
              disabled={loading}
            >
              {statusOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <Controller
          name="dueDate"
          control={control}
          render={({ field }) => (
            <DateTimePicker
              label="Due Date"
              value={field.value}
              onChange={(date) => field.onChange(date)}
              disabled={loading}
              minDateTime={new Date()}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!errors.dueDate,
                  helperText: errors.dueDate?.message,
                },
              }}
            />
          )}
        />

        <Controller
          name="assignedTo"
          control={control}
          render={({ field }) => (
            <Autocomplete
              options={users}
              getOptionLabel={(option) =>
                option.displayName
                  ? `${option.displayName} (${option.email})`
                  : option.email
              }
              value={users.find((u) => u.uid === field.value) || null}
              onChange={(_, newValue) => field.onChange(newValue?.uid || undefined)}
              loading={loadingUsers}
              disabled={loading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Assign To"
                  error={!!errors.assignedTo}
                  helperText={errors.assignedTo?.message}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingUsers ? <CircularProgress size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          )}
        />

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
          {onCancel && (
            <Button onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
          )}
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : task ? 'Update Task' : 'Create Task'}
          </Button>
        </Box>
      </Box>
    </LocalizationProvider>
  );
}
