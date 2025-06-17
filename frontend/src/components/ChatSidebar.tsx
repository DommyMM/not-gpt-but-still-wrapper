import React from 'react';
import { Plus, Pin, Trash2 } from 'lucide-react';

interface Chat {
    id: string;
    messages: { content: string }[];
    model: string;
    createdAt: string;
    updatedAt: string;
    pinned?: boolean;
}

interface ChatSidebarProps {
    chats: Chat[];
    currentChatId: string | null;
    onNewChat: () => void;
    onLoadChat: (chatId: string) => void;
    onDeleteChat: (chatId: string) => void;
    onPinChat: (chatId: string) => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ 
    chats, 
    currentChatId, 
    onNewChat, 
    onLoadChat, 
    onDeleteChat,
    onPinChat 
}) => {
    // Sort chats: pinned first, then by date
    const sortedChats = [...chats].sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    return (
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
                <div className="space-y-1">
                    {sortedChats.map((chat) => (
                        <div
                            key={chat.id}
                            className={`relative text-gray-300 text-sm p-2 rounded hover:bg-white/10 cursor-pointer truncate flex items-center justify-between group overflow-hidden ${
                                currentChatId === chat.id ? 'bg-white/10' : ''
                            }`}
                        >
                            <div
                                className="flex-1 truncate flex items-center gap-2"
                                onClick={() => onLoadChat(chat.id)}
                            >
                                {chat.pinned && (
                                    <Pin className="w-3 h-3 text-cyan-400 flex-shrink-0" />
                                )}
                                <span className="truncate">
                                    {chat.messages[0]?.content || 'New Chat'}
                                </span>
                            </div>

                            {/* Action buttons container with slide-in animation */}
                            <div className="flex items-center gap-1 transform translate-x-full group-hover:translate-x-0 transition-transform duration-200 ease-out">
                                {/* Pin button */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onPinChat(chat.id);
                                    }}
                                    className={`w-6 h-6 flex items-center justify-center rounded transition-all ${
                                        chat.pinned 
                                            ? 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30' 
                                            : 'bg-gray-500/20 text-gray-400 hover:bg-gray-500/30 hover:text-gray-300'
                                    }`}
                                    title={chat.pinned ? 'Unpin chat' : 'Pin chat'}
                                >
                                    <Pin className="w-3 h-3" />
                                </button>

                                {/* Delete button */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteChat(chat.id);
                                    }}
                                    className="w-6 h-6 flex items-center justify-center bg-red-500/20 hover:bg-red-500/30 rounded text-red-400 hover:text-red-300 transition-all"
                                    title="Delete chat"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ChatSidebar; 