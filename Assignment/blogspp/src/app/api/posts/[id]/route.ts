import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/mongodb';
import Post from '@/models/Post';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await connectToDatabase();
        const post = await Post.findById(id).populate('author', 'name image');

        if (!post) {
            return NextResponse.json({ message: 'Post not found' }, { status: 404 });
        }

        return NextResponse.json(post);
    } catch (error) {
        return NextResponse.json({ message: 'Error fetching post' }, { status: 500 });
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const { title, content } = await req.json();

        await connectToDatabase();

        const post = await Post.findById(id);

        if (!post) {
            return NextResponse.json({ message: 'Post not found' }, { status: 404 });
        }

        if (post.author.toString() !== (session.user as any).id) {
            return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
        }

        post.title = title || post.title;
        post.content = content || post.content;

        await post.save();

        revalidatePath('/');
        revalidatePath(`/posts/${id}`);

        return NextResponse.json(post);
    } catch (error) {
        return NextResponse.json({ message: 'Error updating post' }, { status: 500 });
    }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        await connectToDatabase();

        const post = await Post.findById(id);

        if (!post) {
            return NextResponse.json({ message: 'Post not found' }, { status: 404 });
        }

        if (post.author.toString() !== (session.user as any).id) {
            return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
        }

        await post.deleteOne();

        revalidatePath('/');
        revalidatePath(`/posts/${id}`);

        return NextResponse.json({ message: 'Post deleted' });
    } catch (error) {
        return NextResponse.json({ message: 'Error deleting post' }, { status: 500 });
    }
}
