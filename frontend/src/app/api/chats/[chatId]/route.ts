import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const CHATS_DIR = path.join(process.cwd(), 'data', 'chats');

// GET /api/chats/[chatId] - Get a specific chat
export async function GET(request: Request, context: { params: { chatId: string } }) {
    const { params } = await context;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'default';
    const chatId = (await params).chatId;
    
    try {
        const chatPath = path.join(CHATS_DIR, userId, `${chatId}.json`);
        
        try {
            const content = await fs.readFile(chatPath, 'utf-8');
            return NextResponse.json(JSON.parse(content));
        } catch {
            return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
        }
    } catch (error) {
        console.error('Error reading chat:', error);
        return NextResponse.json({ error: 'Failed to read chat' }, { status: 500 });
    }
}

// PUT /api/chats/[chatId] - Update a specific chat
export async function PUT(request: Request, context: { params: { chatId: string } }) {
    const { params } = await context;
    try {
        const { userId = 'default', messages } = await request.json();
        const chatId = (await params).chatId;
        
        const chatPath = path.join(CHATS_DIR, userId, `${chatId}.json`);
        
        try {
            await fs.access(chatPath);
        } catch {
            return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
        }

        const existingChat = JSON.parse(await fs.readFile(chatPath, 'utf-8'));
        const updatedChat = {
            ...existingChat,
            messages,
            updatedAt: new Date().toISOString()
        };

        await fs.writeFile(chatPath, JSON.stringify(updatedChat, null, 2));
        return NextResponse.json(updatedChat);
    } catch (error) {
        console.error('Error updating chat:', error);
        return NextResponse.json({ error: 'Failed to update chat' }, { status: 500 });
    }
}

// DELETE /api/chats/[chatId] - Delete a specific chat
export async function DELETE(request: Request, context: { params: { chatId: string } }) {
    const { params } = await context;
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId') || 'default';
        const chatId = (await params).chatId;
        
        const chatPath = path.join(CHATS_DIR, userId, `${chatId}.json`);
        
        try {
            await fs.access(chatPath);
        } catch {
            return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
        }

        await fs.unlink(chatPath);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting chat:', error);
        return NextResponse.json({ error: 'Failed to delete chat' }, { status: 500 });
    }
} 