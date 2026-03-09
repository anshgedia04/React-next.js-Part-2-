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

// GET /api/tasks/[id] - Get single task
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const decodedToken = await verifyAuth(request);
    if (!decodedToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { uid } = decodedToken;
    const role = await getUserRole(uid);
    const isAdmin = role === 'admin';
    const { id } = params;

    const taskDoc = await adminDb.collection('tasks').doc(id).get();

    if (!taskDoc.exists) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const data = taskDoc.data();

    // Check permissions
    if (!isAdmin && data?.ownerId !== uid && data?.assignedTo !== uid) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({
      task: {
        id: taskDoc.id,
        ...data,
        dueDate: data?.dueDate?.toDate?.()?.toISOString() || null,
        createdAt: data?.createdAt?.toDate?.()?.toISOString() || null,
        updatedAt: data?.updatedAt?.toDate?.()?.toISOString() || null,
      },
    });
  } catch (error) {
    console.error('Error fetching task:', error);
    return NextResponse.json(
      { error: 'Failed to fetch task' },
      { status: 500 }
    );
  }
}

// PUT /api/tasks/[id] - Update task
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const decodedToken = await verifyAuth(request);
    if (!decodedToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { uid } = decodedToken;
    const role = await getUserRole(uid);
    const isAdmin = role === 'admin';
    const { id } = params;

    const taskDoc = await adminDb.collection('tasks').doc(id).get();

    if (!taskDoc.exists) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const existingData = taskDoc.data();

    // Check permissions - only owner or admin can update
    if (!isAdmin && existingData?.ownerId !== uid) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, status, dueDate, assignedTo } = body;

    // Build update object
    const updateData: Record<string, unknown> = {
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (title !== undefined) {
      if (title.length < 3) {
        return NextResponse.json(
          { error: 'Title must be at least 3 characters' },
          { status: 400 }
        );
      }
      updateData.title = title;
    }

    if (description !== undefined) {
      if (!description) {
        return NextResponse.json(
          { error: 'Description is required' },
          { status: 400 }
        );
      }
      updateData.description = description;
    }

    if (status !== undefined) {
      if (!['todo', 'in-progress', 'done'].includes(status)) {
        return NextResponse.json(
          { error: 'Invalid status' },
          { status: 400 }
        );
      }
      updateData.status = status;
    }

    if (dueDate !== undefined) {
      const dueDateObj = new Date(dueDate);
      if (dueDateObj <= new Date()) {
        return NextResponse.json(
          { error: 'Due date must be in the future' },
          { status: 400 }
        );
      }
      updateData.dueDate = Timestamp.fromDate(dueDateObj);
    }

    if (assignedTo !== undefined) {
      updateData.assignedTo = assignedTo || null;
    }

    await adminDb.collection('tasks').doc(id).update(updateData);

    const updatedDoc = await adminDb.collection('tasks').doc(id).get();
    const updatedData = updatedDoc.data();

    return NextResponse.json({
      success: true,
      task: {
        id: updatedDoc.id,
        ...updatedData,
        dueDate: updatedData?.dueDate?.toDate?.()?.toISOString() || null,
        createdAt: updatedData?.createdAt?.toDate?.()?.toISOString() || null,
        updatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error updating task:', error);
    return NextResponse.json(
      { error: 'Failed to update task' },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks/[id] - Delete task
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const decodedToken = await verifyAuth(request);
    if (!decodedToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { uid } = decodedToken;
    const role = await getUserRole(uid);
    const isAdmin = role === 'admin';
    const { id } = params;

    const taskDoc = await adminDb.collection('tasks').doc(id).get();

    if (!taskDoc.exists) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const data = taskDoc.data();

    // Check permissions - only owner or admin can delete
    if (!isAdmin && data?.ownerId !== uid) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await adminDb.collection('tasks').doc(id).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json(
      { error: 'Failed to delete task' },
      { status: 500 }
    );
  }
}
