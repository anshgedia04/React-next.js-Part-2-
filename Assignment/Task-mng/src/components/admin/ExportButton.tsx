'use client';

import { useState } from 'react';
import { Button, CircularProgress } from '@mui/material';
import { Download } from '@mui/icons-material';
import { auth } from '@/lib/firebase/config';
import { useSnackbar } from 'notistack';

interface ExportButtonProps {
  status?: string;
  assignedTo?: string;
}

export function ExportButton({ status, assignedTo }: ExportButtonProps) {
  const [loading, setLoading] = useState(false);
  const { enqueueSnackbar } = useSnackbar();

  const handleExport = async () => {
    setLoading(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const searchParams = new URLSearchParams();
      if (status) searchParams.set('status', status);
      if (assignedTo) searchParams.set('assignedTo', assignedTo);

      const response = await fetch(`/api/tasks/export?${searchParams.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to export tasks');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tasks-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      enqueueSnackbar('Tasks exported successfully', { variant: 'success' });
    } catch {
      enqueueSnackbar('Failed to export tasks', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outlined"
      startIcon={loading ? <CircularProgress size={20} /> : <Download />}
      onClick={handleExport}
      disabled={loading}
    >
      Export CSV
    </Button>
  );
}
