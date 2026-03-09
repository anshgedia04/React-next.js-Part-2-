'use client';

import { useCallback } from 'react';
import {
  Box,
  Grid,
  Typography,
  Button,
  CircularProgress,
  Alert,
  alpha,
} from '@mui/material';
import { Add, SearchOff, ExpandMore } from '@mui/icons-material';
import Link from 'next/link';
import { TaskCard } from './TaskCard';
import { TaskSkeleton } from './TaskSkeleton';
import { TaskSearch } from './TaskSearch';
import { TaskFilters } from './TaskFilters';
import { Task, TaskStatus } from '@/types';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { setFilters, clearFilters, deleteTask } from '@/lib/redux/slices/tasksSlice';
import { useSnackbar } from 'notistack';

interface TaskListProps {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  onLoadMore: () => void;
  totalCount?: number;
}

export function TaskList({ tasks, loading, error, hasMore, onLoadMore, totalCount }: TaskListProps) {
  const dispatch = useAppDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { filters } = useAppSelector((state) => state.tasks);

  const handleSearchChange = useCallback(
    (search: string) => {
      dispatch(setFilters({ search }));
    },
    [dispatch]
  );

  const handleStatusChange = useCallback(
    (status: TaskStatus | '') => {
      dispatch(setFilters({ status }));
    },
    [dispatch]
  );

  const handleClearFilters = useCallback(() => {
    dispatch(clearFilters());
  }, [dispatch]);

  const handleDelete = useCallback(
    async (taskId: string) => {
      try {
        await dispatch(deleteTask(taskId)).unwrap();
        enqueueSnackbar('Task deleted successfully', { variant: 'success' });
      } catch {
        enqueueSnackbar('Failed to delete task', { variant: 'error' });
      }
    },
    [dispatch, enqueueSnackbar]
  );

  // Filter tasks client-side based on search and status
  const filteredTasks = tasks.filter((task) => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      if (
        !task.title.toLowerCase().includes(searchLower) &&
        !task.description.toLowerCase().includes(searchLower)
      ) {
        return false;
      }
    }
    if (filters.status && task.status !== filters.status) {
      return false;
    }
    return true;
  });

  const hasFilters = !!(filters.search || filters.status);

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Typography variant="h4" fontWeight={800}>
          Tasks
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          component={Link}
          href="/tasks/new"
        >
          New Task
        </Button>
      </Box>

      {/* Search + Filters */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          mb: 3,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <TaskSearch value={filters.search} onChange={handleSearchChange} />
        <TaskFilters
          status={filters.status}
          onStatusChange={handleStatusChange}
          onClear={handleClearFilters}
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Loading skeleton */}
      {loading && tasks.length === 0 ? (
        <Grid container spacing={3}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
              <TaskSkeleton count={1} />
            </Grid>
          ))}
        </Grid>
      ) : filteredTasks.length === 0 && !loading ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 10,
            px: 3,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: 3,
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: 4,
              bgcolor: alpha('#64748b', 0.08),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
            }}
          >
            <SearchOff sx={{ fontSize: 32, color: 'text.disabled' }} />
          </Box>
          <Typography variant="h6" color="text.secondary" gutterBottom fontWeight={600}>
            {hasFilters ? 'No tasks match your filters' : 'No tasks yet'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {hasFilters
              ? 'Try adjusting your search or filters'
              : 'Get started by creating your first task'}
          </Typography>
          {!hasFilters ? (
            <Button variant="contained" startIcon={<Add />} component={Link} href="/tasks/new">
              Create Task
            </Button>
          ) : (
            <Button variant="outlined" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          )}
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {filteredTasks.map((task) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={task.id}>
                <TaskCard task={task} onDelete={handleDelete} />
              </Grid>
            ))}
          </Grid>

          {/* Load more footer */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              py: 4,
              gap: 1.5,
            }}
          >
            {(hasMore || filteredTasks.length > 0) && (
              <Typography variant="caption" color="text.disabled" fontWeight={500}>
                Showing {filteredTasks.length}{totalCount && totalCount > filteredTasks.length ? ` of ${totalCount}` : ''} tasks
              </Typography>
            )}
            {loading && <CircularProgress size={28} />}
            {!loading && hasMore && (
              <Button
                onClick={onLoadMore}
                variant="outlined"
                endIcon={<ExpandMore />}
                sx={{
                  borderRadius: 3,
                  px: 4,
                  fontWeight: 600,
                  borderWidth: 2,
                  '&:hover': { borderWidth: 2 },
                }}
              >
                Load More
              </Button>
            )}
            {!loading && !hasMore && filteredTasks.length > 0 && (
              <Typography variant="body2" color="text.disabled" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                ✓ All tasks loaded
              </Typography>
            )}
          </Box>
        </>
      )}
    </Box>
  );
}
