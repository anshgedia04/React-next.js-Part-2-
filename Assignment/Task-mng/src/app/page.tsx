'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  alpha,
  Grid,
} from '@mui/material';
import {
  Assignment,
  Group,
  Speed,
  Security,
  ArrowForward,
} from '@mui/icons-material';
import Link from 'next/link';
import { Navbar } from '@/components/layout';
import { useAuth } from '@/hooks/useAuth';

const features = [
  {
    icon: <Assignment sx={{ fontSize: 36 }} />,
    title: 'Task Management',
    description: 'Create, update, and track tasks effortlessly. Set due dates and stay on top of deadlines.',
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    glow: 'rgba(59,130,246,0.25)',
  },
  {
    icon: <Group sx={{ fontSize: 36 }} />,
    title: 'Team Collaboration',
    description: 'Assign tasks to team members and track progress together in real-time.',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    glow: 'rgba(139,92,246,0.25)',
  },
  {
    icon: <Speed sx={{ fontSize: 36 }} />,
    title: 'Real-time Updates',
    description: 'Changes appear instantly across all connected devices — no refresh needed.',
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)',
    glow: 'rgba(6,182,212,0.25)',
  },
  {
    icon: <Security sx={{ fontSize: 36 }} />,
    title: 'Role-based Access',
    description: 'Admin and user roles with fine-grained permissions to keep data secure.',
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    glow: 'rgba(16,185,129,0.25)',
  },
];

const stats = [
  { value: '100%', label: 'Real-time' },
  { value: 'RBAC', label: 'Secure Access' },
  { value: '∞', label: 'Tasks' },
];

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, loading, router]);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <Box component="main" sx={{ flexGrow: 1 }}>
        {/* ─── Hero Section ─── */}
        <Box
          sx={{
            position: 'relative',
            pt: { xs: 14, sm: 16 },
            pb: { xs: 10, md: 14 },
            overflow: 'hidden',
          }}
        >
          {/* Animated gradient orbs */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
              '&::before': {
                content: '""',
                position: 'absolute',
                top: '-10%',
                left: '-5%',
                width: '50%',
                height: '80%',
                background: 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)',
                borderRadius: '50%',
                animation: 'gradientShift 8s ease infinite',
                backgroundSize: '200% 200%',
              },
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: '-10%',
                right: '-5%',
                width: '55%',
                height: '80%',
                background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)',
                borderRadius: '50%',
              },
            }}
          />

          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{ textAlign: 'center', maxWidth: 760, mx: 'auto' }}>
              {/* Badge */}
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 2,
                  py: 0.75,
                  mb: 3,
                  borderRadius: 99,
                  border: '1px solid',
                  borderColor: alpha('#3b82f6', 0.4),
                  bgcolor: alpha('#3b82f6', 0.08),
                  color: 'primary.main',
                  animation: 'fadeIn 0.6s ease forwards',
                }}
              >
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    animation: 'dotPulse 2s ease-in-out infinite',
                  }}
                />
                <Typography variant="caption" fontWeight={700} letterSpacing="0.05em">
                  BUILT WITH NEXT.JS 14 + FIREBASE
                </Typography>
              </Box>

              <Typography
                variant="h1"
                component="h1"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '2.75rem', sm: '3.75rem', md: '4.5rem' },
                  lineHeight: 1.1,
                  letterSpacing: '-0.03em',
                  mb: 3,
                  animation: 'fadeInUp 0.6s ease 0.1s both',
                }}
              >
                Manage Tasks{' '}
                <Box
                  component="span"
                  sx={{
                    background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 60%, #06b6d4 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    backgroundSize: '200% 200%',
                    animation: 'gradientShift 4s ease infinite',
                  }}
                >
                  Effortlessly
                </Box>
              </Typography>

              <Typography
                variant="h6"
                color="text.secondary"
                sx={{
                  mb: 5,
                  lineHeight: 1.7,
                  fontWeight: 400,
                  animation: 'fadeInUp 0.6s ease 0.2s both',
                }}
              >
                A powerful, real-time task management app to help you stay organised,
                collaborate with your team, and get things done — with role-based access control built in.
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  gap: 2,
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  animation: 'fadeInUp 0.6s ease 0.3s both',
                }}
              >
                <Button
                  variant="contained"
                  size="large"
                  component={Link}
                  href="/register"
                  endIcon={<ArrowForward />}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1rem',
                    borderRadius: 3,
                  }}
                >
                  Get Started Free
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  component={Link}
                  href="/login"
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1rem',
                    borderRadius: 3,
                    borderWidth: 1.5,
                  }}
                >
                  Sign In
                </Button>
              </Box>

              {/* Stats row */}
              <Box
                sx={{
                  display: 'flex',
                  gap: { xs: 3, sm: 6 },
                  justifyContent: 'center',
                  mt: 6,
                  animation: 'fadeInUp 0.6s ease 0.4s both',
                }}
              >
                {stats.map((s) => (
                  <Box key={s.label} sx={{ textAlign: 'center' }}>
                    <Typography
                      variant="h4"
                      fontWeight={800}
                      sx={{
                        background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                      }}
                    >
                      {s.value}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {s.label}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Container>
        </Box>

        {/* ─── Features Section ─── */}
        <Container maxWidth="lg" sx={{ pb: 12 }}>
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography
              variant="overline"
              sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '0.12em' }}
            >
              EVERYTHING YOU NEED
            </Typography>
            <Typography variant="h3" fontWeight={800} mt={1} letterSpacing="-0.02em">
              Features
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {features.map((feature, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    textAlign: 'center',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    animation: `fadeInUp 0.5s ease ${0.1 * index}s both`,
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      boxShadow: `0 20px 40px ${feature.glow}`,
                    },
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    <Box
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: 3,
                        background: feature.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                        mb: 2.5,
                        color: '#ffffff',
                        boxShadow: `0 8px 20px ${feature.glow}`,
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={700}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" lineHeight={1.7}>
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ─── Footer ─── */}
      <Box
        component="footer"
        sx={{
          py: 3,
          textAlign: 'center',
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          TaskFlow &copy; {new Date().getFullYear()} · Built with Next.js 14 & Firebase
        </Typography>
      </Box>
    </Box>
  );
}
