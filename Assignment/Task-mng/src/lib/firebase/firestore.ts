import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  Timestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './config';
import { Task, TaskFormData, TaskStatus, TasksResponse } from '@/types';

const TASKS_COLLECTION = 'tasks';
const PAGE_SIZE = 10;

export async function createTask(
  data: TaskFormData,
  ownerId: string
): Promise<string> {
  const taskData = {
    ...data,
    ownerId,
    dueDate: Timestamp.fromDate(data.dueDate),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, TASKS_COLLECTION), taskData);
  return docRef.id;
}

export async function updateTask(
  taskId: string,
  data: Partial<TaskFormData>
): Promise<void> {
  const taskRef = doc(db, TASKS_COLLECTION, taskId);
  const updateData: Record<string, unknown> = {
    ...data,
    updatedAt: serverTimestamp(),
  };

  if (data.dueDate) {
    updateData.dueDate = Timestamp.fromDate(data.dueDate);
  }

  await updateDoc(taskRef, updateData);
}

export async function deleteTask(taskId: string): Promise<void> {
  const taskRef = doc(db, TASKS_COLLECTION, taskId);
  await deleteDoc(taskRef);
}

export async function getTask(taskId: string): Promise<Task | null> {
  const taskRef = doc(db, TASKS_COLLECTION, taskId);
  const taskSnap = await getDoc(taskRef);

  if (taskSnap.exists()) {
    return { id: taskSnap.id, ...taskSnap.data() } as Task;
  }

  return null;
}

interface GetTasksParams {
  userId?: string;
  isAdmin?: boolean;
  status?: TaskStatus | '';
  search?: string;
  assignedTo?: string;
  cursor?: string;
  pageSize?: number;
}

export async function getTasks(params: GetTasksParams): Promise<TasksResponse> {
  const {
    userId,
    isAdmin = false,
    status,
    search,
    assignedTo,
    cursor,
    pageSize = PAGE_SIZE,
  } = params;

  const constraints: QueryConstraint[] = [];

  // Role-based filtering
  if (!isAdmin && userId) {
    // Users see only their own tasks or tasks assigned to them
    // This requires a compound query or client-side filtering
    // For now, we'll fetch tasks where user is owner
    constraints.push(where('ownerId', '==', userId));
  }

  // Status filter
  if (status) {
    constraints.push(where('status', '==', status));
  }

  // Assigned to filter
  if (assignedTo) {
    constraints.push(where('assignedTo', '==', assignedTo));
  }

  // Order by createdAt descending
  constraints.push(orderBy('createdAt', 'desc'));

  // Pagination
  if (cursor) {
    const cursorDoc = await getDoc(doc(db, TASKS_COLLECTION, cursor));
    if (cursorDoc.exists()) {
      constraints.push(startAfter(cursorDoc));
    }
  }

  // Limit + 1 to check if there are more
  constraints.push(limit(pageSize + 1));

  const q = query(collection(db, TASKS_COLLECTION), ...constraints);
  const snapshot = await getDocs(q);

  const tasks: Task[] = [];
  snapshot.forEach((doc) => {
    const data = doc.data();
    // Client-side search filter (Firestore doesn't support full-text search)
    if (search) {
      const searchLower = search.toLowerCase();
      if (
        !data.title?.toLowerCase().includes(searchLower) &&
        !data.description?.toLowerCase().includes(searchLower)
      ) {
        return;
      }
    }
    // For non-admin users, also include tasks assigned to them
    if (!isAdmin && userId && data.ownerId !== userId && data.assignedTo !== userId) {
      return;
    }
    tasks.push({ id: doc.id, ...data } as Task);
  });

  const hasMore = tasks.length > pageSize;
  if (hasMore) {
    tasks.pop(); // Remove the extra item
  }

  return {
    tasks,
    nextCursor: hasMore && tasks.length > 0 ? tasks[tasks.length - 1].id : null,
    hasMore,
  };
}

export async function getTasksForUser(
  userId: string,
  isAdmin: boolean
): Promise<Task[]> {
  if (isAdmin) {
    const q = query(
      collection(db, TASKS_COLLECTION),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    const tasks: Task[] = [];
    snapshot.forEach((doc) => {
      tasks.push({ id: doc.id, ...doc.data() } as Task);
    });
    return tasks;
  }

  // For non-admin users: fetch tasks owned by user AND tasks assigned to user.
  // Run both queries in parallel. The assignedTo query uses no orderBy to avoid
  // needing a composite index that may not be configured in Firebase console.
  const ownerQuery = query(
    collection(db, TASKS_COLLECTION),
    where('ownerId', '==', userId)
  );

  const assignedQuery = query(
    collection(db, TASKS_COLLECTION),
    where('assignedTo', '==', userId)
  );

  let ownerSnapshot, assignedSnapshot;
  try {
    [ownerSnapshot, assignedSnapshot] = await Promise.all([
      getDocs(ownerQuery),
      getDocs(assignedQuery),
    ]);
  } catch (err) {
    console.error('Error fetching tasks for user:', err);
    // Fallback: return only owned tasks
    const fallbackSnapshot = await getDocs(ownerQuery);
    const fallbackTasks: Task[] = [];
    fallbackSnapshot.forEach((doc) => {
      fallbackTasks.push({ id: doc.id, ...doc.data() } as Task);
    });
    return fallbackTasks;
  }

  const taskMap = new Map<string, Task>();

  ownerSnapshot.forEach((doc) => {
    taskMap.set(doc.id, { id: doc.id, ...doc.data() } as Task);
  });

  assignedSnapshot.forEach((doc) => {
    if (!taskMap.has(doc.id)) {
      taskMap.set(doc.id, { id: doc.id, ...doc.data() } as Task);
    }
  });

  // Sort combined results by createdAt descending
  const tasks = Array.from(taskMap.values()).sort((a, b) => {
    // Firestore Timestamps have a toMillis() method; handle both Timestamp and string
    const getMs = (t: Task) => {
      const val = (t as unknown as Record<string, unknown>).createdAt;
      if (!val) return 0;
      if (typeof (val as { toMillis?: () => number }).toMillis === 'function') {
        return (val as { toMillis: () => number }).toMillis();
      }
      return new Date(val as string).getTime();
    };
    return getMs(b) - getMs(a);
  });

  return tasks;
}

export async function getAllUsers(): Promise<Array<{ uid: string; email: string; displayName?: string }>> {
  const usersSnapshot = await getDocs(collection(db, 'users'));
  const users: Array<{ uid: string; email: string; displayName?: string }> = [];

  usersSnapshot.forEach((doc) => {
    const data = doc.data();
    users.push({
      uid: data.uid,
      email: data.email,
      displayName: data.displayName,
    });
  });

  return users;
}
