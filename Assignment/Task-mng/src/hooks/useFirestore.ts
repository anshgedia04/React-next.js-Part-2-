'use client';

import { useEffect, useRef } from 'react';
import {
  collection,
  doc,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Task } from '@/types';
import { useAppDispatch } from '@/lib/redux/hooks';
import { setTasks, updateTaskInList } from '@/lib/redux/slices/tasksSlice';

interface UseFirestoreTasksOptions {
  userId: string;
  isAdmin: boolean;
  enabled?: boolean;
}

/** Helper to sort tasks newest-first using Firestore Timestamps or ISO strings */
function sortTasksDesc(tasks: Task[]): Task[] {
  return tasks.slice().sort((a, b) => {
    const getMs = (t: Task): number => {
      const val = (t as unknown as Record<string, unknown>).createdAt;
      if (!val) return 0;
      if (typeof (val as { toMillis?: () => number }).toMillis === 'function') {
        return (val as { toMillis: () => number }).toMillis();
      }
      return new Date(val as string).getTime();
    };
    return getMs(b) - getMs(a);
  });
}

export function useFirestoreTasks({ userId, isAdmin, enabled = true }: UseFirestoreTasksOptions) {
  const dispatch = useAppDispatch();
  // Stable shared map survives across both snapshot callbacks
  const tasksMapRef = useRef<Map<string, Task>>(new Map());

  useEffect(() => {
    if (!enabled || !userId) return;

    // Reset map when user/role changes
    tasksMapRef.current = new Map();

    if (isAdmin) {
      // Admin: listen to ALL tasks.
      // NOTE: No orderBy — newly created tasks use serverTimestamp() which is null
      // on the client until the server resolves it. Firestore excludes null-field docs
      // from ordered queries, causing brand-new tasks to vanish until the write settles.
      // Sort is done client-side instead.
      const adminQuery = query(collection(db, 'tasks'));

      const unsub = onSnapshot(adminQuery, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
          const task = { id: change.doc.id, ...change.doc.data() } as Task;
          if (change.type === 'added' || change.type === 'modified') {
            tasksMapRef.current.set(task.id, task);
          } else if (change.type === 'removed') {
            tasksMapRef.current.delete(task.id);
          }
        });
        dispatch(setTasks(sortTasksDesc(Array.from(tasksMapRef.current.values()))));
      });

      return unsub;
    }

    // Non-admin: run TWO simple queries (no composite index needed).
    // Query 1 — tasks owned by user
    const ownedQuery = query(
      collection(db, 'tasks'),
      where('ownerId', '==', userId)
    );

    // Query 2 — tasks assigned to user
    // NOTE: NO orderBy here to avoid requiring a composite Firestore index.
    const assignedQuery = query(
      collection(db, 'tasks'),
      where('assignedTo', '==', userId)
    );

    const dispatchMerged = () => {
      dispatch(setTasks(sortTasksDesc(Array.from(tasksMapRef.current.values()))));
    };

    const unsubOwned = onSnapshot(ownedQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        const task = { id: change.doc.id, ...change.doc.data() } as Task;
        if (change.type === 'added' || change.type === 'modified') {
          tasksMapRef.current.set(task.id, task);
        } else if (change.type === 'removed') {
          tasksMapRef.current.delete(task.id);
        }
      });
      dispatchMerged();
    });

    const unsubAssigned = onSnapshot(assignedQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        const task = { id: change.doc.id, ...change.doc.data() } as Task;
        if (change.type === 'added' || change.type === 'modified') {
          // Always upsert — tasksMap handles dedup by id
          tasksMapRef.current.set(task.id, task);
        } else if (change.type === 'removed') {
          // Only remove from map if user is NOT the owner (owner query handles those)
          if (change.doc.data().ownerId !== userId) {
            tasksMapRef.current.delete(task.id);
          }
        }
      });
      dispatchMerged();
    });

    return () => {
      unsubOwned();
      unsubAssigned();
    };
  }, [userId, isAdmin, enabled, dispatch]);
}

// Hook for listening to a single task
export function useFirestoreTask(taskId: string, enabled = true) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!enabled || !taskId) return;

    const unsub = onSnapshot(doc(db, 'tasks', taskId), (snapshot) => {
      if (snapshot.exists()) {
        const task: Task = {
          id: snapshot.id,
          ...snapshot.data(),
        } as Task;
        dispatch(updateTaskInList(task));
      }
    });

    return unsub;
  }, [taskId, enabled, dispatch]);
}
