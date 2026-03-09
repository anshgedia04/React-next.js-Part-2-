'use client';

import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  LinearProgress,
} from '@mui/material';
import {
  Assignment,
  People,
  Warning,
  CheckCircle,
  Schedule,
  PlayCircle,
} from '@mui/icons-material';
import { auth } from '@/lib/firebase/config';

interface AnalyticsData {
  totalTasks: number;
  totalUsers: number;
  tasksByStatus: {
    todo: number;
    'in-progress': number;
    done: number;
  };
  overdueCount: number;
  userStats: Array<{
    uid: string;
    email: string;
    displayName: string | null;
    total: number;
    todo: number;
    inProgress: number;
    done: number;
  }>;
}

export function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = await auth.currentUser?.getIdToken();
        if (!token) {
          throw new Error('Not authenticated');
        }

        const response = await fetch('/api/admin/analytics', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch analytics');
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!data) {
    return <Alert severity="warning">No data available</Alert>;
  }

  const statCards = [
    {
      title: 'Total Tasks',
      value: data.totalTasks,
      icon: <Assignment sx={{ fontSize: 40 }} />,
      color: 'primary.main',
    },
    {
      title: 'Total Users',
      value: data.totalUsers,
      icon: <People sx={{ fontSize: 40 }} />,
      color: 'secondary.main',
    },
    {
      title: 'Overdue Tasks',
      value: data.overdueCount,
      icon: <Warning sx={{ fontSize: 40 }} />,
      color: 'error.main',
    },
    {
      title: 'Completed',
      value: data.tasksByStatus.done,
      icon: <CheckCircle sx={{ fontSize: 40 }} />,
      color: 'success.main',
    },
  ];

  const statusBreakdown = [
    { label: 'To Do', value: data.tasksByStatus.todo, color: 'warning.main', icon: <Schedule /> },
    { label: 'In Progress', value: data.tasksByStatus['in-progress'], color: 'info.main', icon: <PlayCircle /> },
    { label: 'Done', value: data.tasksByStatus.done, color: 'success.main', icon: <CheckCircle /> },
  ];

  return (
    <Box>
      {/* Overview Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
            <Card>
              <CardContent>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box>
                    <Typography variant="h3" fontWeight={700} sx={{ color: stat.color }}>
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.title}
                    </Typography>
                  </Box>
                  <Box sx={{ color: stat.color, opacity: 0.8 }}>{stat.icon}</Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Status Breakdown */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom fontWeight={600}>
          Tasks by Status
        </Typography>
        <Grid container spacing={3}>
          {statusBreakdown.map((item, index) => (
            <Grid size={{ xs: 12, md: 4 }} key={index}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ color: item.color }}>{item.icon}</Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">{item.label}</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {item.value} ({data.totalTasks > 0 ? Math.round((item.value / data.totalTasks) * 100) : 0}%)
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={data.totalTasks > 0 ? (item.value / data.totalTasks) * 100 : 0}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: 'action.hover',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: item.color,
                        borderRadius: 4,
                      },
                    }}
                  />
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* User Stats Table */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom fontWeight={600}>
          Tasks by User
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell align="right">To Do</TableCell>
                <TableCell align="right">In Progress</TableCell>
                <TableCell align="right">Done</TableCell>
                <TableCell align="right">Completion Rate</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.userStats.map((user) => (
                <TableRow key={user.uid}>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {user.displayName || user.email}
                    </Typography>
                    {user.displayName && (
                      <Typography variant="caption" color="text.secondary">
                        {user.email}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right">{user.total}</TableCell>
                  <TableCell align="right">{user.todo}</TableCell>
                  <TableCell align="right">{user.inProgress}</TableCell>
                  <TableCell align="right">{user.done}</TableCell>
                  <TableCell align="right">
                    {user.total > 0 ? Math.round((user.done / user.total) * 100) : 0}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
