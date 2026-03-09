'use client';

import { Box, Typography } from '@mui/material';
import { Analytics, ExportButton } from '@/components/admin';
import { ProtectedRoute } from '@/components/auth';

export default function AnalyticsPage() {
  return (
    <ProtectedRoute adminOnly>
      <Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 4,
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Typography variant="h4" fontWeight={600}>
            Analytics
          </Typography>
          <ExportButton />
        </Box>

        <Analytics />
      </Box>
    </ProtectedRoute>
  );
}
