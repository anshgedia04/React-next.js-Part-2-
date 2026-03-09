import Link from 'next/link';
import PostCard from '@/components/PostCard';
import connectToDatabase from '@/lib/mongodb';
import Post from '@/models/Post';

export const dynamic = 'force-dynamic'; // SSR

export default async function Home() {
  await connectToDatabase();

  const postsDocuments = await Post.find({})
    .populate('author', 'name image')
    .sort({ createdAt: -1 })
    .lean();

  // Convert ObjectIds to strings and clean up the object for serialization
  const posts = postsDocuments.map(post => ({
    _id: post._id.toString(),
    title: post.title,
    content: post.content,
    createdAt: post.createdAt.toISOString(),
    author: {
      _id: post.author._id.toString(),
      name: post.author.name,
      image: post.author.image,
    }
  }));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center py-12 md:py-20">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 text-gray-900 dark:text-white">
          Explore Latest <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">Stories</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Discover insights, ideas, and perspectives from our beautiful community of writers.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 px-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <h2 className="text-2xl font-semibold mb-2">No posts yet!</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Be the first to share your thoughts.</p>
          <Link
            href="/create"
            className="inline-flex flex-col sm:flex-row items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 md:text-lg transition"
          >
            Create a Post
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
