import connectToDatabase from '@/lib/mongodb';
import Post from '@/models/Post';
import { notFound } from 'next/navigation';
import { Calendar, User, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import PostActions from '@/components/PostActions';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const revalidate = 60; // ISR regenerating the page at most once every 60s

export async function generateStaticParams() {
    await connectToDatabase();
    const posts = await Post.find({}, '_id').limit(10).lean();
    return posts.map((post) => ({
        id: post._id.toString(),
    }));
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    await connectToDatabase();
    const postDoc = await Post.findById(id).populate('author', 'name image').lean();

    const session = await getServerSession(authOptions);

    if (!postDoc) {
        notFound();
    }

    const post = {
        _id: postDoc._id.toString(),
        title: postDoc.title,
        content: postDoc.content,
        createdAt: postDoc.createdAt.toISOString(),
        author: {
            _id: postDoc.author._id.toString(),
            name: postDoc.author.name,
        }
    };

    const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    return (
        <article className="max-w-3xl mx-auto py-8">
            <Link href="/" className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors mb-8 group">
                <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                Back to Posts
            </Link>

            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-8 md:p-12 shadow-sm">
                <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-6 leading-tight">
                    {post.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-10 pb-6 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex items-center">
                        <User size={16} className="mr-2" />
                        <span className="font-medium text-gray-900 dark:text-gray-200">{post.author.name}</span>
                    </div>
                    <div className="flex items-center">
                        <Calendar size={16} className="mr-2" />
                        <span>{formattedDate}</span>
                    </div>
                    {session?.user && (session.user as any).id === post.author._id && (
                        <PostActions postId={post._id} />
                    )}
                </div>

                <div className="prose prose-lg dark:prose-invert max-w-none prose-p:leading-relaxed text-gray-700 dark:text-gray-300">
                    {post.content.split('\n').map((paragraph: string, index: number) => (
                        <p key={index} className="mb-4">
                            {paragraph}
                        </p>
                    ))}
                </div>
            </div>
        </article>
    );
}
