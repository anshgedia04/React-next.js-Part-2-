import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin';

// Verify authentication token
async function verifyAuth(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    return decodedToken;
  } catch {
    return null;
  }
}

// Get user role from Firestore
async function getUserRole(uid: string): Promise<'user' | 'admin'> {
  const userDoc = await adminDb.collection('users').doc(uid).get();
  if (userDoc.exists) {
    return userDoc.data()?.role || 'user';
  }
  return 'user';
}

// GET /api/admin/analytics - Get task analytics (Admin only)
export async function GET(request: NextRequest) {
  try {
    const decodedToken = await verifyAuth(request);
    if (!decodedToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { uid } = decodedToken;
    const role = await getUserRole(uid);

    if (role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Admin only' }, { status: 403 });
    }

    // Get all tasks
    const tasksSnapshot = await adminDb.collection('tasks').get();
    
    // Get all users
    const usersSnapshot = await adminDb.collection('users').get();

    const tasksByStatus = {
      todo: 0,
      'in-progress': 0,
      done: 0,
    };

    const tasksByUser: Record<string, { total: number; todo: number; inProgress: number; done: number }> = {};
    let overdueCount = 0;
    const now = new Date();

    tasksSnapshot.forEach((doc) => {
      const data = doc.data();
      const status = data.status as keyof typeof tasksByStatus;
      const ownerId = data.ownerId as string;
      const dueDate = data.dueDate?.toDate?.();

      // Count by status
      if (tasksByStatus[status] !== undefined) {
        tasksByStatus[status]++;
      }

      // Count overdue tasks (not done and past due date)
      if (status !== 'done' && dueDate && dueDate < now) {
        overdueCount++;
      }

      // Count by user
      if (!tasksByUser[ownerId]) {
        tasksByUser[ownerId] = { total: 0, todo: 0, inProgress: 0, done: 0 };
      }
      tasksByUser[ownerId].total++;
      
      if (status === 'todo') {
        tasksByUser[ownerId].todo++;
      } else if (status === 'in-progress') {
        tasksByUser[ownerId].inProgress++;
      } else if (status === 'done') {
        tasksByUser[ownerId].done++;
      }
    });

    // Build user statistics with email
    const userStats: Array<{
      uid: string;
      email: string;
      displayName: string | null;
      total: number;
      todo: number;
      inProgress: number;
      done: number;
    }> = [];

    usersSnapshot.forEach((doc) => {
      const userData = doc.data();
      const userId = userData.uid;
      const stats = tasksByUser[userId] || { total: 0, todo: 0, inProgress: 0, done: 0 };
      
      userStats.push({
        uid: userId,
        email: userData.email,
        displayName: userData.displayName || null,
        ...stats,
      });
    });

    // Sort by total tasks descending
    userStats.sort((a, b) => b.total - a.total);

    return NextResponse.json({
      totalTasks: tasksSnapshot.size,
      totalUsers: usersSnapshot.size,
      tasksByStatus,
      overdueCount,
      userStats,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
