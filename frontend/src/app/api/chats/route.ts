import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const CHATS_DIR = path.join(process.cwd(), 'data', 'chats');

// Ensure chats directory exists
async function ensureChatsDir() {
    try {
        await fs.access(CHATS_DIR);
    } catch {
        await fs.mkdir(CHATS_DIR, { recursive: true });
    }
}

// GET /api/chats - Get all chats for a user
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'default';

    try {
        await ensureChatsDir();
        const userDir = path.join(CHATS_DIR, userId);
        
        try {
        await fs.access(userDir);
        } catch {
        await fs.mkdir(userDir, { recursive: true });
        return NextResponse.json({ chats: [] });
        }

        const files = await fs.readdir(userDir);
        const chats = await Promise.all(
        files
            .filter(file => file.endsWith('.json'))
            .map(async file => {
            const content = await fs.readFile(path.join(userDir, file), 'utf-8');
            return JSON.parse(content);
            })
        );

        return NextResponse.json({ chats });
    } catch (error) {
        console.error('Error reading chats:', error);
        return NextResponse.json({ error: 'Failed to read chats' }, { status: 500 });
    }
}

// POST /api/chats - Save a new chat
export async function POST(request: Request) {
    try {
        const { userId = 'default', messages, model } = await request.json();
        const chatId = Date.now().toString();
        
        await ensureChatsDir();
        const userDir = path.join(CHATS_DIR, userId);
        await fs.mkdir(userDir, { recursive: true });

        const chatData = {
        id: chatId,
        messages,
        model,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
        };

        await fs.writeFile(
        path.join(userDir, `${chatId}.json`),
        JSON.stringify(chatData, null, 2)
        );

        return NextResponse.json(chatData);
    } catch (error) {
        console.error('Error saving chat:', error);
        return NextResponse.json({ error: 'Failed to save chat' }, { status: 500 });
    }
}

// PUT /api/chats/[chatId] - Update an existing chat
export async function PUT(
    request: Request,
    { params }: { params: { chatId: string } }
    ) {
    try {
        const { userId = 'default', messages } = await request.json();
        const chatId = params.chatId;
        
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

// DELETE /api/chats/[chatId] - Delete a chat
export async function DELETE(
    request: Request,
    { params }: { params: { chatId: string } }
    ) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId') || 'default';
        const chatId = params.chatId;
        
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