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

// GET /api/tasks/export - Export tasks to CSV (Admin only)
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || '';
    const assignedTo = searchParams.get('assignedTo') || '';

    let query = adminDb.collection('tasks').orderBy('createdAt', 'desc');

    if (status) {
      query = query.where('status', '==', status);
    }

    if (assignedTo) {
      query = query.where('assignedTo', '==', assignedTo);
    }

    const snapshot = await query.get();

    // Build CSV
    const headers = ['ID', 'Title', 'Description', 'Status', 'Due Date', 'Owner ID', 'Assigned To', 'Created At', 'Updated At'];
    const rows: string[][] = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      rows.push([
        doc.id,
        `"${(data.title || '').replace(/"/g, '""')}"`,
        `"${(data.description || '').replace(/"/g, '""')}"`,
        data.status || '',
        data.dueDate?.toDate?.()?.toISOString() || '',
        data.ownerId || '',
        data.assignedTo || '',
        data.createdAt?.toDate?.()?.toISOString() || '',
        data.updatedAt?.toDate?.()?.toISOString() || '',
      ]);
    });

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="tasks-export-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Error exporting tasks:', error);
    return NextResponse.json(
      { error: 'Failed to export tasks' },
      { status: 500 }
    );
  }
}
