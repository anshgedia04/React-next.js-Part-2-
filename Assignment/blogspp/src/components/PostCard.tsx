'use client';

import Link from 'next/link';

export default function PostCard({ post }: { post: any }) {
    const formattedDate = new Date(post.createdAt).toLocaleDateString();

    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden hover:shadow-xl dark:hover:shadow-2xl dark:hover:shadow-blue-900/10 transition-all duration-300 transform hover:-translate-y-1">
            <Link href={`/posts/${post._id}`} className="block p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 leading-tight">
                    {post.title}
                </h2>

                <p className="text-gray-600 dark:text-gray-400 mb-6 line-clamp-3 leading-relaxed">
                    {post.content}
                </p>

                <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-4 mt-auto">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                            {post.author.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="text-sm">
                            <p className="text-gray-900 dark:text-gray-200 font-medium">{post.author.name}</p>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-500">{formattedDate}</p>
                </div>
            </Link>
        </div>
    );
}
