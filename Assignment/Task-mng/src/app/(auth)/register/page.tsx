'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Container, Paper, Typography, alpha } from '@mui/material';
import { RegisterForm } from '@/components/auth';
import { Navbar } from '@/components/layout';
import { useAuth } from '@/hooks/useAuth';
import { CheckCircleOutline } from '@mui/icons-material';

export default function RegisterPage() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, loading, router]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Navbar />

      {/* Animated background */}
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '-15%',
            left: '-10%',
            width: '55%',
            height: '75%',
            background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)',
            borderRadius: '50%',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: '-20%',
            right: '-10%',
            width: '60%',
            height: '80%',
            background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)',
            borderRadius: '50%',
          },
        }}
      />

      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            py: 4,
          }}
        >
          {/* Brand header above card */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 20px rgba(139,92,246,0.4)',
              }}
            >
              <CheckCircleOutline sx={{ color: '#fff', fontSize: 22 }} />
            </Box>
            <Typography
              variant="h5"
              fontWeight={800}
              sx={{
                background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              TaskFlow
            </Typography>
          </Box>

          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, sm: 5 },
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              borderRadius: 4,
              border: '1px solid',
              borderColor: (theme) =>
                alpha(theme.palette.divider, theme.palette.mode === 'light' ? 1 : 0.5),
              backdropFilter: 'blur(20px)',
              bgcolor: (theme) =>
                theme.palette.mode === 'light'
                  ? 'rgba(255,255,255,0.9)'
                  : alpha(theme.palette.background.paper, 0.9),
              boxShadow: (theme) =>
                theme.palette.mode === 'light'
                  ? '0 20px 60px rgba(15,23,42,0.12)'
                  : '0 20px 60px rgba(0,0,0,0.5)',
            }}
          >
            <RegisterForm />
          </Paper>
        </Box>
      </Container>
    </Box>
  );
}
