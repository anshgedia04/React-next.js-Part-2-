'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export function ProtectedRoute({ children, adminOnly = false }: ProtectedRouteProps) {
  const router = useRouter();
  const { user, loading, isAuthenticated, firebaseUser } = useAuth();

  useEffect(() => {
    if (!loading) {
      // No Firebase user at all → go to login
      if (!firebaseUser) {
        router.push('/login');
      } else if (adminOnly && user?.role !== 'admin') {
        router.push('/dashboard');
      }
    }
  }, [loading, firebaseUser, isAuthenticated, user, adminOnly, router]);

  // Still resolving Firebase auth state
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // No Firebase user — redirect is in progress, render nothing
  if (!firebaseUser) {
    return null;
  }

  // Admin-only route and user is not admin
  if (adminOnly && user?.role !== 'admin') {
    return null;
  }

  return <>{children}</>;
}
