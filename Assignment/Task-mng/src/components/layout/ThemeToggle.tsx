'use client';

import { IconButton, Tooltip } from '@mui/material';
import { DarkMode, LightMode } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { toggleTheme } from '@/lib/redux/slices/uiSlice';

export function ThemeToggle() {
  const dispatch = useAppDispatch();
  const { theme } = useAppSelector((state) => state.ui);

  const handleToggle = () => {
    dispatch(toggleTheme());
  };

  return (
    <Tooltip title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
      <IconButton
        onClick={handleToggle}
        color="inherit"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          width: 38,
          height: 38,
          transition: 'all 0.3s ease',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background:
              theme === 'dark'
                ? 'rgba(251,191,36,0.12)'
                : 'rgba(59,130,246,0.1)',
            transition: 'background 0.3s ease',
          },
          '&:hover': {
            transform: 'rotate(15deg) scale(1.1)',
            '&::before': {
              background:
                theme === 'dark'
                  ? 'rgba(251,191,36,0.22)'
                  : 'rgba(59,130,246,0.18)',
            },
          },
          '& .MuiSvgIcon-root': {
            transition: 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
            color: theme === 'dark' ? '#fbbf24' : '#3b82f6',
          },
        }}
      >
        {theme === 'light' ? <DarkMode /> : <LightMode />}
      </IconButton>
    </Tooltip>
  );
}
