'use client';

import { Card, CardContent, Box, Skeleton } from '@mui/material';

interface TaskSkeletonProps {
    count?: number;
}

function SingleTaskSkeleton() {
    return (
        <Card sx={{ borderLeft: '4px solid', borderLeftColor: 'divider' }}>
            <CardContent>
                {/* Title row */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                    <Skeleton variant="text" width="65%" height={28} />
                    <Skeleton variant="circular" width={28} height={28} />
                </Box>
                {/* Description lines */}
                <Skeleton variant="text" width="100%" height={18} />
                <Skeleton variant="text" width="80%" height={18} sx={{ mb: 2 }} />
                {/* Chips */}
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Skeleton variant="rounded" width={70} height={24} />
                </Box>
                {/* Meta */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Skeleton variant="rounded" width={20} height={20} />
                    <Skeleton variant="text" width={100} height={16} />
                </Box>
                {/* Footer */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.5 }}>
                    <Skeleton variant="rounded" width={90} height={30} />
                </Box>
            </CardContent>
        </Card>
    );
}

export function TaskSkeleton({ count = 6 }: TaskSkeletonProps) {
    return (
        <>
            {Array.from({ length: count }).map((_, i) => (
                <SingleTaskSkeleton key={i} />
            ))}
        </>
    );
}
