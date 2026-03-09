import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectToDatabase from '@/lib/mongodb';
import Post from '@/models/Post';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        await connectToDatabase();
        // Using populate to get author details with the post
        const posts = await Post.find({}).populate('author', 'name image').sort({ createdAt: -1 });
        return NextResponse.json(posts);
    } catch (error) {
        return NextResponse.json({ message: 'Error fetching posts' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { title, content } = await req.json();

        if (!title || !content) {
            return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
        }

        await connectToDatabase();

        const newPost = new Post({
            title,
            content,
            author: (session.user as any).id,
        });

        await newPost.save();

        revalidatePath('/');

        return NextResponse.json(newPost, { status: 201 });
    } catch (error) {
        return NextResponse.json({ message: 'Error creating post' }, { status: 500 });
    }
}
