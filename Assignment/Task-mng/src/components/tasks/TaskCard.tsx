'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  IconButton,
  Box,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  alpha,
} from '@mui/material';
import {
  MoreVert,
  Edit,
  Delete,
  AccessTime,
  Person,
} from '@mui/icons-material';
import { format } from 'date-fns';
import Link from 'next/link';
import { Task, TaskStatus } from '@/types';
import { useRole } from '@/hooks/useRole';

interface TaskCardProps {
  task: Task;
  onDelete?: (taskId: string) => void;
}

const statusColors: Record<TaskStatus, 'warning' | 'info' | 'success'> = {
  todo: 'warning',
  'in-progress': 'info',
  done: 'success',
};

const statusLabels: Record<TaskStatus, string> = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};

const statusBorder: Record<TaskStatus, string> = {
  todo: '#f59e0b',
  'in-progress': '#06b6d4',
  done: '#10b981',
};

export function TaskCard({ task, onDelete }: TaskCardProps) {
  const { canEditTask, canDeleteTask } = useRole();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDeleteClick = () => {
    handleMenuClose();
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    setDeleteDialogOpen(false);
    onDelete?.(task.id);
  };

  const dueDate = task.dueDate?.toDate?.() || new Date(task.dueDate as unknown as string);
  const isOverdue = task.status !== 'done' && dueDate < new Date();
  const borderColor = statusBorder[task.status];

  return (
    <>
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderLeft: `4px solid ${borderColor}`,
          transition: 'transform 0.25s ease, box-shadow 0.25s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: `0 16px 40px ${alpha(borderColor, 0.25)}`,
          },
        }}
      >
        <CardContent sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Typography
              variant="subtitle1"
              component={Link}
              href={`/tasks/${task.id}`}
              sx={{
                textDecoration: 'none',
                color: 'inherit',
                '&:hover': { color: 'primary.main' },
                fontWeight: 700,
                flexGrow: 1,
                lineHeight: 1.3,
              }}
            >
              {task.title}
            </Typography>
            {(canEditTask(task.ownerId) || canDeleteTask(task.ownerId)) && (
              <IconButton size="small" onClick={handleMenuOpen} sx={{ ml: 0.5, mt: -0.5, flexShrink: 0 }}>
                <MoreVert fontSize="small" />
              </IconButton>
            )}
          </Box>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 2,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              lineHeight: 1.6,
            }}
          >
            {task.description}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            <Chip
              label={statusLabels[task.status]}
              color={statusColors[task.status]}
              size="small"
              sx={{ fontWeight: 700, fontSize: '0.68rem' }}
            />
            {isOverdue && (
              <Chip
                label="Overdue"
                color="error"
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.68rem',
                  animation: 'dotPulse 2s ease-in-out infinite',
                }}
              />
            )}
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Box
                sx={{
                  width: 20,
                  height: 20,
                  borderRadius: 1,
                  bgcolor: alpha(isOverdue ? '#ef4444' : '#64748b', 0.1),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AccessTime sx={{ fontSize: 12, color: isOverdue ? 'error.main' : 'text.secondary' }} />
              </Box>
              <Typography
                variant="caption"
                color={isOverdue ? 'error.main' : 'text.secondary'}
                fontWeight={isOverdue ? 700 : 400}
              >
                {isOverdue ? 'Overdue · ' : 'Due: '}
                {format(dueDate, 'MMM d, yyyy')}
              </Typography>
            </Box>
            {task.assignedTo && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: 1,
                    bgcolor: alpha('#8b5cf6', 0.1),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Person sx={{ fontSize: 12, color: 'secondary.main' }} />
                </Box>
                <Typography variant="caption" color="text.secondary">
                  Assigned
                </Typography>
              </Box>
            )}
          </Box>
        </CardContent>

        <CardActions sx={{ justifyContent: 'flex-end', pt: 0, pb: 1.5, px: 2 }}>
          <Button
            size="small"
            component={Link}
            href={`/tasks/${task.id}`}
            sx={{ fontWeight: 600, fontSize: '0.78rem' }}
          >
            View Details →
          </Button>
        </CardActions>
      </Card>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        {canEditTask(task.ownerId) && (
          <MenuItem component={Link} href={`/tasks/${task.id}`} onClick={handleMenuClose}>
            <ListItemIcon><Edit fontSize="small" /></ListItemIcon>
            Edit
          </MenuItem>
        )}
        {canDeleteTask(task.ownerId) && (
          <MenuItem onClick={handleDeleteClick}>
            <ListItemIcon><Delete fontSize="small" color="error" /></ListItemIcon>
            <Typography color="error">Delete</Typography>
          </MenuItem>
        )}
      </Menu>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={700}>Delete Task</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete &quot;{task.title}&quot;? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} variant="outlined">
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
