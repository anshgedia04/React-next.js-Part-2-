'use client';

import { Box, Typography } from '@mui/material';
import { UserList } from '@/components/admin';
import { ProtectedRoute } from '@/components/auth';

export default function UsersPage() {
  return (
    <ProtectedRoute adminOnly>
      <Box>
        <Typography variant="h4" fontWeight={600} sx={{ mb: 4 }}>
          Users
        </Typography>

        <UserList />
      </Box>
    </ProtectedRoute>
  );
}
