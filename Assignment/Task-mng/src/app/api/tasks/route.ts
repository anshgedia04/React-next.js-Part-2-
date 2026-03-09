import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { Timestamp, FieldValue } from 'firebase-admin/firestore';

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

// GET /api/tasks - List tasks
export async function GET(request: NextRequest) {
  try {
    const decodedToken = await verifyAuth(request);
    if (!decodedToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { uid } = decodedToken;
    const role = await getUserRole(uid);
    const isAdmin = role === 'admin';

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const assignedTo = searchParams.get('assignedTo') || '';
    const cursor = searchParams.get('cursor') || '';
    const limitParam = parseInt(searchParams.get('limit') || '10', 10);
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc';

    let query = adminDb.collection('tasks').orderBy(sortBy, sortOrder);

    // Role-based filtering: non-admin users see only their own or assigned tasks
    // Note: Firestore doesn't support OR queries well, so we'll do this in two queries
    if (!isAdmin) {
      // This is a simplified approach - in production, consider using composite indexes
      query = query.where('ownerId', '==', uid);
    }

    // Status filter
    if (status) {
      query = query.where('status', '==', status);
    }

    // Assigned to filter (only for admin)
    if (assignedTo && isAdmin) {
      query = query.where('assignedTo', '==', assignedTo);
    }

    // Cursor-based pagination
    if (cursor) {
      const cursorDoc = await adminDb.collection('tasks').doc(cursor).get();
      if (cursorDoc.exists) {
        query = query.startAfter(cursorDoc);
      }
    }

    // Limit + 1 to check if there are more
    query = query.limit(limitParam + 1);

    const snapshot = await query.get();
    let tasks: Array<Record<string, unknown>> = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      
      // Client-side search filter
      if (search) {
        const searchLower = search.toLowerCase();
        if (
          !data.title?.toLowerCase().includes(searchLower) &&
          !data.description?.toLowerCase().includes(searchLower)
        ) {
          return;
        }
      }

      tasks.push({
        id: doc.id,
        ...data,
        dueDate: data.dueDate?.toDate?.()?.toISOString() || null,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || null,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() || null,
      });
    });

    // For non-admin users, also fetch assigned tasks
    if (!isAdmin && !status && !assignedTo) {
      const assignedQuery = adminDb
        .collection('tasks')
        .where('assignedTo', '==', uid)
        .orderBy(sortBy, sortOrder)
        .limit(limitParam);

      const assignedSnapshot = await assignedQuery.get();
      assignedSnapshot.forEach((doc) => {
        const data = doc.data();
        
        // Avoid duplicates
        if (tasks.find((t) => t.id === doc.id)) return;
        
        // Client-side search filter
        if (search) {
          const searchLower = search.toLowerCase();
          if (
            !data.title?.toLowerCase().includes(searchLower) &&
            !data.description?.toLowerCase().includes(searchLower)
          ) {
            return;
          }
        }

        tasks.push({
          id: doc.id,
          ...data,
          dueDate: data.dueDate?.toDate?.()?.toISOString() || null,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || null,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || null,
        });
      });

      // Sort combined results
      tasks.sort((a, b) => {
        const aVal = a[sortBy] as string;
        const bVal = b[sortBy] as string;
        return sortOrder === 'desc'
          ? bVal.localeCompare(aVal)
          : aVal.localeCompare(bVal);
      });
    }

    const hasMore = tasks.length > limitParam;
    if (hasMore) {
      tasks = tasks.slice(0, limitParam);
    }

    return NextResponse.json({
      tasks,
      nextCursor: hasMore && tasks.length > 0 ? tasks[tasks.length - 1].id : null,
      hasMore,
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

// POST /api/tasks - Create task
export async function POST(request: NextRequest) {
  try {
    const decodedToken = await verifyAuth(request);
    if (!decodedToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { uid } = decodedToken;
    const body = await request.json();

    const { title, description, status, dueDate, assignedTo } = body;

    // Validation
    if (!title || title.length < 3) {
      return NextResponse.json(
        { error: 'Title must be at least 3 characters' },
        { status: 400 }
      );
    }

    if (!description) {
      return NextResponse.json(
        { error: 'Description is required' },
        { status: 400 }
      );
    }

    if (!dueDate || new Date(dueDate) <= new Date()) {
      return NextResponse.json(
        { error: 'Due date must be in the future' },
        { status: 400 }
      );
    }

    const taskData = {
      title,
      description,
      status: status || 'todo',
      dueDate: Timestamp.fromDate(new Date(dueDate)),
      ownerId: uid,
      assignedTo: assignedTo || null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    const docRef = await adminDb.collection('tasks').add(taskData);
    const newDoc = await docRef.get();
    const data = newDoc.data();

    return NextResponse.json({
      success: true,
      task: {
        id: docRef.id,
        ...data,
        dueDate: data?.dueDate?.toDate?.()?.toISOString() || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    );
  }
}
