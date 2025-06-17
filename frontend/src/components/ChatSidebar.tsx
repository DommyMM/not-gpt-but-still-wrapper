import React from 'react';
import { Plus } from 'lucide-react';

interface Chat {
    id: string;
    messages: { content: string }[];
    model: string;
    createdAt: string;
    updatedAt: string;
}

interface ChatSidebarProps {
    chats: Chat[];
    currentChatId: string | null;
    onNewChat: () => void;
    onLoadChat: (chatId: string) => void;
    onDeleteChat: (chatId: string) => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ chats, currentChatId, onNewChat, onLoadChat, onDeleteChat }) => (
    <div className="w-64 bg-black/20 backdrop-blur-lg border-r border-white/10 flex flex-col">
        {/* New Chat Button */}
        <div className="p-4">
        <button
            onClick={onNewChat}
            className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 hover:scale-105 hover:shadow-lg flex items-center justify-center gap-2"
        >
            <Plus className="w-4 h-4" />
            New Chat
        </button>
        </div>
        {/* Chat History */}
        <div className="flex-1 px-4 overflow-y-auto">
        <div className="text-gray-400 text-sm mb-2">Previous Chats</div>
        <div className="space-y-2">
            {chats.map((chat) => (
            <div
                key={chat.id}
                className={`text-gray-300 text-sm p-2 rounded hover:bg-white/10 cursor-pointer truncate flex items-center justify-between group ${
                currentChatId === chat.id ? 'bg-white/10' : ''
                }`}
            >
                <div
                className="flex-1 truncate"
                onClick={() => onLoadChat(chat.id)}
                >
                {chat.messages[0]?.content || 'New Chat'}
                </div>
                <button
                onClick={e => {
                    e.stopPropagation();
                    onDeleteChat(chat.id);
                }}
                className="ml-2 w-7 h-7 flex items-center justify-center bg-red-500 hover:bg-red-600 rounded-md text-white text-lg transition-all opacity-0 group-hover:opacity-100"
                >
                ×
                </button>
            </div>
            ))}
        </div>
        </div>
    </div>
);

export default ChatSidebar; 