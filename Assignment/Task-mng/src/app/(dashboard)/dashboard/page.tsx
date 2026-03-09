'use client';

import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  alpha,
  Grid,
  Skeleton,
} from '@mui/material';
import {
  Assignment,
  CheckCircle,
  Schedule,
  PlayCircle,
  Add,
  ArrowForward,
  AccessTime,
} from '@mui/icons-material';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useAppSelector } from '@/lib/redux/hooks';
import { useFirestoreTasks } from '@/hooks/useFirestore';
import { format } from 'date-fns';

const statConfig = [
  {
    title: 'Total Tasks',
    key: 'total' as const,
    icon: <Assignment sx={{ fontSize: 28 }} />,
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    glow: 'rgba(59,130,246,0.25)',
    bg: '#3b82f6',
  },
  {
    title: 'To Do',
    key: 'todo' as const,
    icon: <Schedule sx={{ fontSize: 28 }} />,
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    glow: 'rgba(245,158,11,0.25)',
    bg: '#f59e0b',
  },
  {
    title: 'In Progress',
    key: 'inProgress' as const,
    icon: <PlayCircle sx={{ fontSize: 28 }} />,
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)',
    glow: 'rgba(6,182,212,0.25)',
    bg: '#06b6d4',
  },
  {
    title: 'Completed',
    key: 'done' as const,
    icon: <CheckCircle sx={{ fontSize: 28 }} />,
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    glow: 'rgba(16,185,129,0.25)',
    bg: '#10b981',
  },
];

const statusChipColor: Record<string, 'warning' | 'info' | 'success'> = {
  todo: 'warning',
  'in-progress': 'info',
  done: 'success',
};

const statusLabel: Record<string, string> = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { items: tasks, loading } = useAppSelector((state) => state.tasks);

  // Real-time Firestore listener — keeps dashboard stats in sync automatically
  useFirestoreTasks({
    userId: user?.uid ?? '',
    isAdmin: user?.role === 'admin',
    enabled: !!user,
  });

  const taskStats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    inProgress: tasks.filter((t) => t.status === 'in-progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  return (
    <Box sx={{ animation: 'fadeIn 0.4s ease' }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          mb: 4,
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800} letterSpacing="-0.02em">
            Welcome back,{' '}
            <Box
              component="span"
              sx={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {user?.displayName || 'User'}
            </Box>
            ! 👋
          </Typography>
          <Typography variant="body1" color="text.secondary" mt={0.5}>
            Here&apos;s an overview of your tasks today
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          component={Link}
          href="/tasks/new"
          sx={{ flexShrink: 0 }}
        >
          New Task
        </Button>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statConfig.map((stat, i) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={stat.title}>
            <Card
              sx={{
                position: 'relative',
                overflow: 'hidden',
                transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                animation: `fadeInUp 0.5s ease ${i * 0.07}s both`,
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 16px 40px ${stat.glow}`,
                },
              }}
            >
              {/* Gradient accent bar */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 4,
                  background: stat.gradient,
                }}
              />
              <CardContent sx={{ pt: 3 }}>
                {loading ? (
                  <>
                    <Skeleton variant="text" width="50%" height={48} />
                    <Skeleton variant="text" width="70%" />
                  </>
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{
                          background: stat.gradient,
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          backgroundClip: 'text',
                          lineHeight: 1.1,
                        }}
                      >
                        {taskStats[stat.key]}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mt={0.5} fontWeight={600}>
                        {stat.title}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: 3,
                        background: alpha(stat.bg, 0.12),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: stat.bg,
                      }}
                    >
                      {stat.icon}
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Recent Tasks */}
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" fontWeight={700}>
            Recent Tasks
          </Typography>
          {tasks.length > 0 && (
            <Button size="small" endIcon={<ArrowForward />} component={Link} href="/tasks">
              View All
            </Button>
          )}
        </Box>

        {loading ? (
          <Grid container spacing={2}>
            {[1, 2, 3].map((i) => (
              <Grid size={12} key={i}>
                <Card>
                  <CardContent>
                    <Skeleton variant="text" width="40%" height={28} />
                    <Skeleton variant="text" width="70%" />
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : tasks.length === 0 ? (
          <Card
            sx={{
              textAlign: 'center',
              py: 6,
              border: '2px dashed',
              borderColor: 'divider',
              bgcolor: 'transparent',
              boxShadow: 'none',
            }}
          >
            <CardContent>
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: 4,
                  bgcolor: alpha('#3b82f6', 0.1),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                  color: 'primary.main',
                }}
              >
                <Assignment sx={{ fontSize: 32 }} />
              </Box>
              <Typography variant="h6" color="text.secondary" gutterBottom fontWeight={600}>
                No tasks yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                Get started by creating your first task
              </Typography>
              <Button variant="contained" startIcon={<Add />} component={Link} href="/tasks/new">
                Create Task
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={2}>
            {tasks.slice(0, 5).map((task, i) => {
              const dueDate = task.dueDate?.toDate?.() || new Date(task.dueDate as unknown as string);
              const isOverdue = task.status !== 'done' && dueDate < new Date();
              return (
                <Grid size={12} key={task.id}>
                  <Card
                    component={Link}
                    href={`/tasks/${task.id}`}
                    sx={{
                      cursor: 'pointer',
                      textDecoration: 'none',
                      display: 'block',
                      borderLeft: '4px solid',
                      borderLeftColor:
                        task.status === 'done'
                          ? 'success.main'
                          : task.status === 'in-progress'
                            ? 'info.main'
                            : 'warning.main',
                      transition: 'all 0.2s ease',
                      animation: `fadeInUp 0.4s ease ${i * 0.05}s both`,
                      '&:hover': {
                        transform: 'translateX(4px)',
                        boxShadow: 3,
                      },
                    }}
                  >
                    <CardContent
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                        py: '12px !important',
                      }}
                    >
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography variant="subtitle1" fontWeight={700} noWrap>
                          {task.title}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                          <AccessTime sx={{ fontSize: 12, color: isOverdue ? 'error.main' : 'text.disabled' }} />
                          <Typography variant="caption" color={isOverdue ? 'error.main' : 'text.secondary'}>
                            {format(dueDate, 'MMM d, yyyy')}
                            {isOverdue ? ' · Overdue' : ''}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={statusLabel[task.status]}
                        color={statusChipColor[task.status]}
                        size="small"
                        sx={{ fontWeight: 700 }}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>
    </Box>
  );
}
