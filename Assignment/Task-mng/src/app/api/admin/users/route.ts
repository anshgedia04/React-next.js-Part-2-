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

// GET /api/admin/users - List all users (Admin only)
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

    const snapshot = await adminDb.collection('users').orderBy('createdAt', 'desc').get();

    const users: Array<Record<string, unknown>> = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      users.push({
        uid: data.uid,
        email: data.email,
        displayName: data.displayName || null,
        role: data.role,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || null,
      });
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}
