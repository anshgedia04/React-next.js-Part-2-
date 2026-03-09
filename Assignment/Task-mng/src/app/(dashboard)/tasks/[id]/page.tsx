'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Box,
  Typography,
  Paper,
  IconButton,
  CircularProgress,
  Alert,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import Link from 'next/link';
import { useSnackbar } from 'notistack';
import { TaskForm } from '@/components/tasks';
import { TaskSchemaData } from '@/lib/validations/taskSchema';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { fetchTaskById, updateTask } from '@/lib/redux/slices/tasksSlice';

export default function TaskDetailPage() {
  const router = useRouter();
  const params = useParams();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { canEditTask } = useRole();
  const { enqueueSnackbar } = useSnackbar();
  const { selectedTask, loading, error } = useAppSelector((state) => state.tasks);
  const [submitting, setSubmitting] = useState(false);

  const taskId = params.id as string;

  useEffect(() => {
    if (taskId) {
      dispatch(fetchTaskById(taskId));
    }
  }, [taskId, dispatch]);

  const handleSubmit = async (data: TaskSchemaData) => {
    if (!user || !selectedTask) return;

    setSubmitting(true);
    try {
      await dispatch(
        updateTask({
          taskId: selectedTask.id,
          data: {
            title: data.title,
            description: data.description,
            status: data.status,
            dueDate: data.dueDate,
            assignedTo: data.assignedTo,
          },
        })
      ).unwrap();

      enqueueSnackbar('Task updated successfully', { variant: 'success' });
      router.push('/tasks');
    } catch (error) {
      enqueueSnackbar('Failed to update task', { variant: 'error' });
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <IconButton component={Link} href="/tasks">
            <ArrowBack />
          </IconButton>
          <Typography variant="h4" fontWeight={600}>
            Task Details
          </Typography>
        </Box>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!selectedTask) {
    return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <IconButton component={Link} href="/tasks">
            <ArrowBack />
          </IconButton>
          <Typography variant="h4" fontWeight={600}>
            Task Details
          </Typography>
        </Box>
        <Alert severity="warning">Task not found</Alert>
      </Box>
    );
  }

  const canEdit = canEditTask(selectedTask.ownerId);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton component={Link} href="/tasks">
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" fontWeight={600}>
          {canEdit ? 'Edit Task' : 'View Task'}
        </Typography>
      </Box>

      <Paper sx={{ p: 3, maxWidth: 600 }}>
        {canEdit ? (
          <TaskForm
            task={selectedTask}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            loading={submitting}
          />
        ) : (
          <Box>
            <Typography variant="h6" gutterBottom>
              {selectedTask.title}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {selectedTask.description}
            </Typography>
            <Typography variant="body2">
              Status: {selectedTask.status}
            </Typography>
            <Typography variant="body2">
              Due: {selectedTask.dueDate?.toDate?.()?.toLocaleDateString() || 'N/A'}
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
