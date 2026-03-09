'use client';

import { useAppSelector } from '@/lib/redux/hooks';

export function useRole() {
  const { user } = useAppSelector((state) => state.auth);

  const isAdmin = user?.role === 'admin';
  const isUser = user?.role === 'user';

  const canEditTask = (taskOwnerId: string) => {
    if (!user) return false;
    if (isAdmin) return true;
    return taskOwnerId === user.uid;
  };

  const canDeleteTask = (taskOwnerId: string) => {
    if (!user) return false;
    if (isAdmin) return true;
    return taskOwnerId === user.uid;
  };

  const canViewTask = (taskOwnerId: string, assignedTo?: string) => {
    if (!user) return false;
    if (isAdmin) return true;
    return taskOwnerId === user.uid || assignedTo === user.uid;
  };

  return {
    role: user?.role,
    isAdmin,
    isUser,
    canEditTask,
    canDeleteTask,
    canViewTask,
  };
}
