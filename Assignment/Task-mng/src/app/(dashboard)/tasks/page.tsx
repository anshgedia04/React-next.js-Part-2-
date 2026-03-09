'use client';

import { useCallback, useState } from 'react';
import { Box } from '@mui/material';
import { TaskList } from '@/components/tasks';
import { useAuth } from '@/hooks/useAuth';
import { useAppSelector } from '@/lib/redux/hooks';
import { useFirestoreTasks } from '@/hooks/useFirestore';

const PAGE_SIZE = 6;

export default function TasksPage() {
  const { user } = useAuth();
  const { items: tasks, loading, error } = useAppSelector((state) => state.tasks);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Real-time Firestore listener — keeps tasks in sync automatically
  useFirestoreTasks({
    userId: user?.uid ?? '',
    isAdmin: user?.role === 'admin',
    enabled: !!user,
  });

  const visibleTasks = tasks.slice(0, visibleCount);
  const hasMore = tasks.length > visibleCount;

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  }, []);

  return (
    <Box>
      <TaskList
        tasks={visibleTasks}
        loading={loading}
        error={error}
        hasMore={hasMore}
        onLoadMore={handleLoadMore}
        totalCount={tasks.length}
      />
    </Box>
  );
}
