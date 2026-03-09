'use client';

import { usePathname } from 'next/navigation';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  Divider,
  Typography,
  alpha,
} from '@mui/material';
import {
  Dashboard,
  Assignment,
  Add,
  People,
  Analytics,
  CheckCircleOutline,
} from '@mui/icons-material';
import Link from 'next/link';
import { useRole } from '@/hooks/useRole';

const DRAWER_WIDTH = 240;

interface SidebarProps {
  open?: boolean;
  variant?: 'permanent' | 'temporary';
  onClose?: () => void;
}

export function Sidebar({ open = true, variant = 'permanent', onClose }: SidebarProps) {
  const pathname = usePathname();
  const { isAdmin } = useRole();

  const mainMenuItems = [
    { text: 'Dashboard', icon: <Dashboard />, href: '/dashboard' },
    { text: 'Tasks', icon: <Assignment />, href: '/tasks' },
    { text: 'New Task', icon: <Add />, href: '/tasks/new' },
  ];

  const adminMenuItems = [
    { text: 'Analytics', icon: <Analytics />, href: '/admin/analytics' },
    { text: 'Users', icon: <People />, href: '/admin/users' },
  ];

  const NavItem = ({
    item,
    accentColor = 'primary',
  }: {
    item: { text: string; icon: React.ReactNode; href: string };
    accentColor?: 'primary' | 'secondary';
  }) => {
    const isActive = pathname === item.href;
    return (
      <ListItem disablePadding>
        <ListItemButton
          component={Link}
          href={item.href}
          selected={isActive}
          onClick={onClose}
          sx={{
            mx: 1,
            mb: 0.5,
            borderRadius: 2.5,
            transition: 'all 0.2s ease',
            ...(isActive
              ? {
                background:
                  accentColor === 'primary'
                    ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
                    : 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                color: '#ffffff',
                boxShadow:
                  accentColor === 'primary'
                    ? '0 4px 14px rgba(59,130,246,0.35)'
                    : '0 4px 14px rgba(139,92,246,0.35)',
                '&:hover': {
                  background:
                    accentColor === 'primary'
                      ? 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)'
                      : 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)',
                },
                '& .MuiListItemIcon-root': { color: '#ffffff' },
              }
              : {
                '&:hover': {
                  bgcolor: alpha(
                    accentColor === 'primary' ? '#3b82f6' : '#8b5cf6',
                    0.08
                  ),
                  pl: 2.5,
                },
              }),
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 38,
              color: isActive ? 'inherit' : 'text.secondary',
              transition: 'color 0.2s',
            }}
          >
            {item.icon}
          </ListItemIcon>
          <ListItemText
            primary={item.text}
            primaryTypographyProps={{ fontWeight: isActive ? 700 : 500, fontSize: '0.9rem' }}
          />
        </ListItemButton>
      </ListItem>
    );
  };

  const drawerContent = (
    <>
      <Toolbar />
      <Box sx={{ overflow: 'auto', py: 1 }}>
        {/* Brand in sidebar for mobile */}
        {variant === 'temporary' && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              px: 2.5,
              py: 1.5,
              mb: 1,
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
              }}
            >
              <CheckCircleOutline sx={{ color: '#fff', fontSize: 18 }} />
            </Box>
            <Typography fontWeight={800} fontSize="1.1rem"
              sx={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              TaskFlow
            </Typography>
          </Box>
        )}

        <Typography
          variant="overline"
          sx={{
            px: 2.5,
            display: 'block',
            color: 'text.disabled',
            fontSize: '0.65rem',
            letterSpacing: '0.1em',
            mb: 0.5,
          }}
        >
          Main Menu
        </Typography>
        <List dense disablePadding>
          {mainMenuItems.map((item) => (
            <NavItem key={item.text} item={item} accentColor="primary" />
          ))}
        </List>

        {isAdmin && (
          <>
            <Divider sx={{ my: 1.5, mx: 2 }} />
            <Typography
              variant="overline"
              sx={{
                px: 2.5,
                display: 'block',
                color: 'text.disabled',
                fontSize: '0.65rem',
                letterSpacing: '0.1em',
                mb: 0.5,
              }}
            >
              Admin
            </Typography>
            <List dense disablePadding>
              {adminMenuItems.map((item) => (
                <NavItem key={item.text} item={item} accentColor="secondary" />
              ))}
            </List>
          </>
        )}
      </Box>
    </>
  );

  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}

export { DRAWER_WIDTH };
