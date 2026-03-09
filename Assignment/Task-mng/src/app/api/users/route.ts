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
        return await adminAuth.verifyIdToken(token);
    } catch {
        return null;
    }
}

// GET /api/users - List all users for "Assign To" dropdown
// Any authenticated user can call this (only returns uid, email, displayName)
export async function GET(request: NextRequest) {
    try {
        const decodedToken = await verifyAuth(request);
        if (!decodedToken) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const snapshot = await adminDb.collection('users').orderBy('email', 'asc').get();

        const users: Array<{ uid: string; email: string; displayName: string | null }> = [];

        snapshot.forEach((doc) => {
            const data = doc.data();
            users.push({
                uid: data.uid || doc.id,
                email: data.email,
                displayName: data.displayName || null,
            });
        });

        return NextResponse.json({ users });
    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
}
