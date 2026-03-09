import { Timestamp } from 'firebase/firestore';

export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: Timestamp;
  ownerId: string;
  assignedTo?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface TaskFormData {
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: Date;
  assignedTo?: string;
}

export interface TaskFilters {
  search: string;
  status: TaskStatus | '';
  assignedTo: string;
}

export interface TasksResponse {
  tasks: Task[];
  nextCursor: string | null;
  hasMore: boolean;
}
