'use client';

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { auth } from '@/lib/firebase/config';
import { Task, TasksResponse, TaskFormData } from '@/types';

const API_BASE = '/api';

async function getAuthToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken();
}

interface FetchTasksParams {
  search?: string;
  status?: string;
  assignedTo?: string;
  cursor?: string;
  limit?: number;
}

async function fetchTasks(params: FetchTasksParams): Promise<TasksResponse> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated');

  const searchParams = new URLSearchParams();
  if (params.search) searchParams.set('search', params.search);
  if (params.status) searchParams.set('status', params.status);
  if (params.assignedTo) searchParams.set('assignedTo', params.assignedTo);
  if (params.cursor) searchParams.set('cursor', params.cursor);
  if (params.limit) searchParams.set('limit', params.limit.toString());

  const response = await fetch(`${API_BASE}/tasks?${searchParams.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch tasks');
  }

  return response.json();
}

export function useInfiniteTasksQuery(params: Omit<FetchTasksParams, 'cursor'>) {
  return useInfiniteQuery({
    queryKey: ['tasks', params],
    queryFn: ({ pageParam }) => fetchTasks({ ...params, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor || undefined,
    staleTime: 30 * 1000, // 30 seconds
  });
}

// Create task mutation
async function createTaskApi(data: TaskFormData): Promise<{ task: Task }> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      ...data,
      dueDate: data.dueDate.toISOString(),
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create task');
  }

  return response.json();
}

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTaskApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

// Update task mutation
async function updateTaskApi({
  taskId,
  data,
}: {
  taskId: string;
  data: Partial<TaskFormData>;
}): Promise<{ task: Task }> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated');

  const body: Record<string, unknown> = { ...data };
  if (data.dueDate) {
    body.dueDate = data.dueDate.toISOString();
  }

  const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update task');
  }

  return response.json();
}

export function useUpdateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTaskApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

// Delete task mutation
async function deleteTaskApi(taskId: string): Promise<void> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to delete task');
  }
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTaskApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

// Fetch users for admin
async function fetchUsers(): Promise<{ users: Array<{ uid: string; email: string; displayName?: string; role: string; createdAt: string }> }> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE}/admin/users`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch users');
  }

  return response.json();
}

export function useUsersQuery(enabled = true) {
  return useInfiniteQuery({
    queryKey: ['users'],
    queryFn: () => fetchUsers(),
    enabled,
    initialPageParam: undefined,
    getNextPageParam: () => undefined,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch analytics for admin
interface AnalyticsData {
  totalTasks: number;
  totalUsers: number;
  tasksByStatus: {
    todo: number;
    'in-progress': number;
    done: number;
  };
  overdueCount: number;
  userStats: Array<{
    uid: string;
    email: string;
    displayName: string | null;
    total: number;
    todo: number;
    inProgress: number;
    done: number;
  }>;
}

async function fetchAnalytics(): Promise<AnalyticsData> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE}/admin/analytics`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch analytics');
  }

  return response.json();
}

export function useAnalyticsQuery(enabled = true) {
  return useInfiniteQuery({
    queryKey: ['analytics'],
    queryFn: () => fetchAnalytics(),
    enabled,
    initialPageParam: undefined,
    getNextPageParam: () => undefined,
    staleTime: 60 * 1000, // 1 minute
  });
}
