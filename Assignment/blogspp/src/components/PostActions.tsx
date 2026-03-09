'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Edit } from 'lucide-react';
import Link from 'next/link';

export default function PostActions({ postId }: { postId: string }) {
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this post?')) return;

        setIsDeleting(true);
        try {
            const res = await fetch(`/api/posts/${postId}`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                throw new Error('Failed to delete post');
            }

            router.push('/');
            router.refresh();
        } catch (error) {
            console.error(error);
            alert('Failed to delete the post. Please try again.');
            setIsDeleting(false);
        }
    };

    return (
        <div className="flex items-center space-x-3 ml-auto">
            <Link
                href={`/posts/${postId}/edit`}
                className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
            >
                <Edit size={16} className="mr-1.5" />
                Edit
            </Link>
            <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 rounded-md hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors disabled:opacity-50"
            >
                <Trash2 size={16} className="mr-1.5" />
                {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
        </div>
    );
}
