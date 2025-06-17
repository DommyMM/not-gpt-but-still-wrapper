import React from 'react';
import MessageBubble from './MessageBubble';

interface Message {
    id: string;
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
    model?: string;
    tokensPerSecond?: number;
    totalTokens?: number;
    completionTime?: number;
    versions?: any[];
    currentVersionIndex?: number;
}

interface MessagesListProps {
    messages: Message[];
    onRetry: (messageId: string, newModel: string) => void;
    onVersionChange: (messageId: string, versionIndex: number) => void;
    isLoading: boolean;
}

const MessagesList: React.FC<MessagesListProps> = ({ messages, onRetry, onVersionChange, isLoading }) => (
    <div className="space-y-6 max-w-4xl mx-auto">
        {messages.map((message) => (
        <MessageBubble
            key={message.id}
            message={message}
            onRetry={(newModel) => onRetry(message.id, newModel)}
            onVersionChange={(index) => onVersionChange(message.id, index)}
        />
        ))}
        {isLoading && (
        <div className="flex justify-start">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 max-w-xs">
            <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-100"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-200"></div>
            </div>
            </div>
        </div>
        )}
    </div>
);

export default MessagesList; 