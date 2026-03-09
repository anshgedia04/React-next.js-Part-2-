'use client';

import { useMemo, useEffect } from 'react';
import {
  ThemeProvider as MuiThemeProvider,
  createTheme,
  CssBaseline,
  alpha,
} from '@mui/material';
import { useAppSelector, useAppDispatch } from '@/lib/redux/hooks';
import { setTheme } from '@/lib/redux/slices/uiSlice';

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { theme: mode } = useAppSelector((state) => state.ui);
  const dispatch = useAppDispatch();

  // On first mount (client only), hydrate theme from localStorage / system pref
  useEffect(() => {
    const stored = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (stored === 'dark' || stored === 'light') {
      dispatch(setTheme(stored));
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      dispatch(setTheme('dark'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist to localStorage and toggle Tailwind dark class whenever mode changes
  useEffect(() => {
    localStorage.setItem('theme', mode);
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, [mode]);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: '#3b82f6',
            light: '#60a5fa',
            dark: '#2563eb',
            contrastText: '#ffffff',
          },
          secondary: {
            main: '#8b5cf6',
            light: '#a78bfa',
            dark: '#7c3aed',
            contrastText: '#ffffff',
          },
          error: {
            main: '#ef4444',
            light: '#fca5a5',
            dark: '#dc2626',
          },
          warning: {
            main: '#f59e0b',
            light: '#fcd34d',
            dark: '#d97706',
          },
          info: {
            main: '#06b6d4',
            light: '#67e8f9',
            dark: '#0284c7',
          },
          success: {
            main: '#10b981',
            light: '#6ee7b7',
            dark: '#059669',
          },
          background: {
            default: mode === 'light' ? '#f8fafc' : '#0f172a',
            paper: mode === 'light' ? '#ffffff' : '#1e293b',
          },
          text: {
            primary: mode === 'light' ? '#0f172a' : '#f1f5f9',
            secondary: mode === 'light' ? '#64748b' : '#94a3b8',
          },
          divider: mode === 'light' ? 'rgba(15,23,42,0.08)' : 'rgba(241,245,249,0.08)',
        },
        typography: {
          fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
          h1: { fontWeight: 800, letterSpacing: '-0.025em' },
          h2: { fontWeight: 700, letterSpacing: '-0.02em' },
          h3: { fontWeight: 700, letterSpacing: '-0.015em' },
          h4: { fontWeight: 700, letterSpacing: '-0.01em' },
          h5: { fontWeight: 600 },
          h6: { fontWeight: 600 },
          subtitle1: { fontWeight: 500 },
          button: { fontWeight: 600, letterSpacing: '0.01em' },
        },
        shape: { borderRadius: 12 },
        shadows: [
          'none',
          mode === 'light'
            ? '0 1px 3px rgba(15,23,42,0.08), 0 1px 2px rgba(15,23,42,0.06)'
            : '0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.25)',
          mode === 'light'
            ? '0 4px 6px rgba(15,23,42,0.07), 0 2px 4px rgba(15,23,42,0.05)'
            : '0 4px 6px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2)',
          mode === 'light'
            ? '0 10px 15px rgba(15,23,42,0.1), 0 4px 6px rgba(15,23,42,0.07)'
            : '0 10px 20px rgba(0,0,0,0.4), 0 4px 6px rgba(0,0,0,0.3)',
          mode === 'light'
            ? '0 20px 25px rgba(15,23,42,0.12), 0 8px 10px rgba(15,23,42,0.08)'
            : '0 20px 25px rgba(0,0,0,0.5), 0 8px 10px rgba(0,0,0,0.3)',
          mode === 'light'
            ? '0 25px 50px rgba(15,23,42,0.15)'
            : '0 25px 50px rgba(0,0,0,0.6)',
          ...Array(19).fill('none'),
        ] as unknown as import('@mui/material/styles').Shadows,
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              body: {
                transition: 'background-color 0.3s ease, color 0.3s ease',
              },
            },
          },
          MuiAppBar: {
            styleOverrides: {
              root: {
                backgroundImage: 'none',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                backgroundColor:
                  mode === 'light'
                    ? 'rgba(248,250,252,0.85)'
                    : 'rgba(15,23,42,0.85)',
                borderBottom: `1px solid ${mode === 'light'
                  ? 'rgba(15,23,42,0.08)'
                  : 'rgba(241,245,249,0.06)'
                  }`,
                color: mode === 'light' ? '#0f172a' : '#f1f5f9',
                boxShadow: 'none',
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                textTransform: 'none',
                borderRadius: 10,
                fontWeight: 600,
                transition: 'all 0.2s ease',
              },
              containedPrimary: {
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                boxShadow: '0 4px 14px rgba(59,130,246,0.35)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)',
                  boxShadow: '0 6px 20px rgba(59,130,246,0.5)',
                  transform: 'translateY(-1px)',
                },
              },
              containedSecondary: {
                background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                boxShadow: '0 4px 14px rgba(139,92,246,0.35)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)',
                  boxShadow: '0 6px 20px rgba(139,92,246,0.5)',
                  transform: 'translateY(-1px)',
                },
              },
              outlined: {
                borderWidth: 1.5,
                '&:hover': {
                  borderWidth: 1.5,
                  transform: 'translateY(-1px)',
                },
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 16,
                boxShadow:
                  mode === 'light'
                    ? '0 1px 3px rgba(15,23,42,0.08), 0 1px 2px rgba(15,23,42,0.04)'
                    : '0 4px 16px rgba(0,0,0,0.4)',
                border: `1px solid ${mode === 'light'
                  ? 'rgba(15,23,42,0.06)'
                  : 'rgba(241,245,249,0.06)'
                  }`,
                transition: 'box-shadow 0.25s ease, transform 0.25s ease',
              },
            },
          },
          MuiTextField: {
            styleOverrides: {
              root: {
                '& .MuiOutlinedInput-root': {
                  borderRadius: 10,
                  transition: 'box-shadow 0.2s',
                  '&.Mui-focused': {
                    boxShadow: `0 0 0 3px ${alpha('#3b82f6', 0.15)}`,
                  },
                },
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                backgroundImage: 'none',
              },
              elevation3: {
                boxShadow:
                  mode === 'light'
                    ? '0 10px 40px rgba(15,23,42,0.12), 0 4px 12px rgba(15,23,42,0.08)'
                    : '0 10px 40px rgba(0,0,0,0.5), 0 4px 12px rgba(0,0,0,0.4)',
              },
            },
          },
          MuiChip: {
            styleOverrides: {
              root: {
                fontWeight: 600,
                borderRadius: 8,
                fontSize: '0.7rem',
                letterSpacing: '0.04em',
              },
            },
          },
          MuiDrawer: {
            styleOverrides: {
              paper: {
                backgroundImage: 'none',
                borderRight: `1px solid ${mode === 'light'
                  ? 'rgba(15,23,42,0.08)'
                  : 'rgba(241,245,249,0.06)'
                  }`,
              },
            },
          },
          MuiSkeleton: {
            styleOverrides: {
              root: {
                borderRadius: 8,
              },
            },
          },
          MuiDialog: {
            styleOverrides: {
              paper: {
                borderRadius: 20,
                boxShadow:
                  mode === 'light'
                    ? '0 25px 60px rgba(15,23,42,0.2)'
                    : '0 25px 60px rgba(0,0,0,0.7)',
              },
            },
          },
          MuiListItemButton: {
            styleOverrides: {
              root: {
                borderRadius: 10,
                transition: 'all 0.2s ease',
              },
            },
          },
          MuiTooltip: {
            styleOverrides: {
              tooltip: {
                borderRadius: 8,
                fontSize: '0.75rem',
                fontWeight: 500,
              },
            },
          },
        },
      }),
    [mode]
  );

  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MuiThemeProvider>
  );
}
