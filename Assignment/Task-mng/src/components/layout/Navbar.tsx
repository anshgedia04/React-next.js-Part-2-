'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Avatar,
  Divider,
  ListItemIcon,
  alpha,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Logout,
  Dashboard,
  Assignment,
  AdminPanelSettings,
  CheckCircleOutline,
} from '@mui/icons-material';
import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { logoutUser } from '@/lib/redux/slices/authSlice';

interface NavbarProps {
  onMenuClick?: () => void;
}

function stringToColor(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash) % 360;
  return `hsl(${h}, 60%, 55%)`;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAuth();
  const { isAdmin } = useRole();
  const { theme: mode } = useAppSelector((state) => state.ui);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleMenuClose();
    await dispatch(logoutUser());
    router.push('/login');
  };

  const avatarColor = user?.email ? stringToColor(user.email) : '#3b82f6';
  const initials = (user?.displayName?.[0] || user?.email?.[0] || 'U').toUpperCase();

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar sx={{ gap: 0.5 }}>
        {isAuthenticated && (
          <IconButton
            color="inherit"
            edge="start"
            onClick={onMenuClick}
            sx={{ mr: 1, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
        )}

        {/* Brand */}
        <Box
          component={Link}
          href={isAuthenticated ? '/dashboard' : '/'}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            textDecoration: 'none',
            flexGrow: 1,
          }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(59,130,246,0.4)',
              flexShrink: 0,
            }}
          >
            <CheckCircleOutline sx={{ color: '#fff', fontSize: 18 }} />
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              letterSpacing: '-0.02em',
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            TaskFlow
          </Typography>
        </Box>

        <ThemeToggle />

        {isAuthenticated ? (
          <>
            <IconButton
              onClick={handleMenuOpen}
              size="small"
              sx={{ ml: 0.5 }}
              aria-controls="account-menu"
              aria-haspopup="true"
            >
              <Avatar
                sx={{
                  width: 34,
                  height: 34,
                  bgcolor: avatarColor,
                  fontSize: '0.875rem',
                  fontWeight: 700,
                  border: `2px solid ${alpha(avatarColor, 0.4)}`,
                  boxShadow: `0 0 0 2px ${alpha(avatarColor, 0.2)}`,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'scale(1.08)',
                    boxShadow: `0 0 0 3px ${alpha(avatarColor, 0.35)}`,
                  },
                }}
              >
                {initials}
              </Avatar>
            </IconButton>
            <Menu
              id="account-menu"
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1.5,
                    minWidth: 220,
                    borderRadius: 3,
                    overflow: 'hidden',
                  },
                },
              }}
            >
              <Box sx={{ px: 2, py: 1.5, pb: 1 }}>
                <Typography variant="subtitle2" fontWeight={700}>
                  {user?.displayName || 'User'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.email}
                </Typography>
                {isAdmin && (
                  <Box
                    sx={{
                      display: 'inline-flex',
                      mt: 0.5,
                      px: 1,
                      py: 0.25,
                      borderRadius: 99,
                      bgcolor: alpha('#8b5cf6', mode === 'light' ? 0.1 : 0.15),
                      color: '#8b5cf6',
                    }}
                  >
                    <Typography variant="caption" fontWeight={700} fontSize="0.65rem">
                      ADMIN
                    </Typography>
                  </Box>
                )}
              </Box>
              <Divider />
              <MenuItem component={Link} href="/dashboard" onClick={handleMenuClose} sx={{ py: 1.25 }}>
                <ListItemIcon><Dashboard fontSize="small" /></ListItemIcon>
                Dashboard
              </MenuItem>
              <MenuItem component={Link} href="/tasks" onClick={handleMenuClose} sx={{ py: 1.25 }}>
                <ListItemIcon><Assignment fontSize="small" /></ListItemIcon>
                Tasks
              </MenuItem>
              {isAdmin && (
                <MenuItem component={Link} href="/admin/analytics" onClick={handleMenuClose} sx={{ py: 1.25 }}>
                  <ListItemIcon><AdminPanelSettings fontSize="small" /></ListItemIcon>
                  Admin Panel
                </MenuItem>
              )}
              <Divider />
              <MenuItem
                onClick={handleLogout}
                sx={{
                  py: 1.25,
                  color: 'error.main',
                  '& .MuiListItemIcon-root': { color: 'error.main' },
                }}
              >
                <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              color="inherit"
              component={Link}
              href="/login"
              sx={{ fontWeight: 600 }}
            >
              Sign In
            </Button>
            <Button
              variant="contained"
              color="primary"
              component={Link}
              href="/register"
              sx={{ px: 2.5 }}
            >
              Get Started
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
