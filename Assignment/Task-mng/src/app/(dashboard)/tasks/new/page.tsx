'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  Paper,
  IconButton,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import Link from 'next/link';
import { useSnackbar } from 'notistack';
import { TaskForm } from '@/components/tasks';
import { TaskSchemaData } from '@/lib/validations/taskSchema';
import { useAuth } from '@/hooks/useAuth';
import { useAppDispatch } from '@/lib/redux/hooks';
import { createTask } from '@/lib/redux/slices/tasksSlice';

export default function NewTaskPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data: TaskSchemaData) => {
    if (!user) return;

    setLoading(true);
    try {
      await dispatch(
        createTask({
          data: {
            ...data,
            dueDate: data.dueDate,
          },
          ownerId: user.uid,
        })
      ).unwrap();

      enqueueSnackbar('Task created successfully', { variant: 'success' });
      router.push('/tasks');
    } catch (error) {
      enqueueSnackbar('Failed to create task', { variant: 'error' });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton component={Link} href="/tasks">
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" fontWeight={600}>
          Create New Task
        </Typography>
      </Box>

      <Paper sx={{ p: 3, maxWidth: 600 }}>
        <TaskForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={loading}
        />
      </Paper>
    </Box>
  );
}
