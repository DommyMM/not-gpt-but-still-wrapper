'use client';

import { useState, useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import ModelSelector from './ModelSelector';
import ChatSidebar from './ChatSidebar';
import MessagesList from './MessagesList';
import ChatInput from './ChatInput';

interface MessageVersion {
    content: string;
    model: string;
    timestamp: Date;
    tokensPerSecond?: number;
    totalTokens?: number;
    completionTime?: number;
}

interface Message {
    id: string;
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
    model?: string;
    tokensPerSecond?: number;
    totalTokens?: number;
    completionTime?: number;
    versions?: MessageVersion[]; 
    currentVersionIndex?: number;
}

interface Chat {
    id: string;
    messages: Message[];
    model: string;
    createdAt: string;
    updatedAt: string;
    pinned: boolean;
}

const modelSpeeds: Record<string, number> = {
    'llama3.1-8b': 2200,
    'llama-3.3-70b': 2100,
    'qwen-3-32b': 2100,
    'llama-4-scout-17b-16e-instruct': 2600,
};

export default function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedModel, setSelectedModel] = useState('llama3.1-8b');
    const [chats, setChats] = useState<Chat[]>([]);
    const [currentChatId, setCurrentChatId] = useState<string | null>(null);
    const [isChatLoading, setIsChatLoading] = useState(false);
    const [isStreaming, setIsStreaming] = useState(true);

    const suggestedPrompts = [
        "Tell me a fun fact about space!",
        "What's the coolest animal and why?",
        "How do computers learn?",
        "Can you write a short story about a robot?",
        "What's the most interesting thing about AI?"
    ];

    const sendDebounceRef = useRef<number>(0);
    const chatCreationInProgress = useRef(false);

    // Load chats on component mount
    useEffect(() => {
        loadChats();
    }, []);

    const loadChats = async () => {
        try {
            const response = await fetch('/api/chats');
            const data = await response.json();
            setChats(data.chats);
        } catch (error) {
            console.error('Error loading chats:', error);
        }
    };

    const createNewChat = async () => {
        setMessages([]);
        setCurrentChatId(null);
    };

    const loadChat = async (chatId: string) => {
        try {
            setIsChatLoading(true);
            const response = await fetch(`/api/chats/${chatId}`);
            const chat = await response.json();
            console.log('Loaded chat:', chat);
            setMessages(chat.messages);
            setSelectedModel(chat.model);
            setCurrentChatId(chatId);
            setIsChatLoading(false);
        } catch (error) {
            setIsChatLoading(false);
            console.error('Error loading chat:', error);
        }
    };

    const saveChat = async (messagesToSave: Message[] = messages) => {
        try {
            const chatData = {
                messages: messagesToSave,
                model: selectedModel
            };

            if (currentChatId) {
                await fetch(`/api/chats/${currentChatId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(chatData)
                });
            } else {
                if (chatCreationInProgress.current) {
                    console.log('Chat creation already in progress, skipping duplicate POST.');
                    return;
                }
                chatCreationInProgress.current = true;
                console.log('Creating new chat with data:', chatData);
                const response = await fetch('/api/chats', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(chatData)
                });
                const newChat = await response.json();
                setCurrentChatId(newChat.id);
                chatCreationInProgress.current = false;
                await loadChats();
            }
        } catch (error) {
            chatCreationInProgress.current = false;
            console.error('Error saving chat:', error);
        }
    };

    const deleteChat = async (chatId: string) => {
        try {
            await fetch(`/api/chats/${chatId}`, { method: 'DELETE' });
            if (currentChatId === chatId) {
                createNewChat();
            }
            await loadChats();
        } catch (error) {
            console.error('Error deleting chat:', error);
        }
    };

    const pinChat = async (chatId: string) => {
        try {
            // Find the chat and toggle its pinned status
            const chatToUpdate = chats.find(chat => chat.id === chatId);
            if (!chatToUpdate) return;

            const updatedChat = {
                ...chatToUpdate,
                pinned: !chatToUpdate.pinned
            };

            // Update the chat via API
            await fetch(`/api/chats/${chatId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedChat)
            });

            // Update local state
            setChats(prevChats => 
                prevChats.map(chat => 
                    chat.id === chatId 
                        ? { ...chat, pinned: !chat.pinned }
                        : chat
                )
            );
        } catch (error) {
            console.error('Error pinning chat:', error);
        }
    };

    const handleSendMessage = async () => {
        const now = Date.now();
        if (now - sendDebounceRef.current < 1000) return; // 1 second debounce
        sendDebounceRef.current = now;

        if (!inputValue.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            content: inputValue,
            role: 'user',
            timestamp: new Date()
        };

        if (currentChatId) {
            setMessages(prev => {
                const updated = [...prev, userMessage];
                saveChat(updated);
                return updated;
            });
        } else {
            setMessages(prev => [...prev, userMessage]);
        }
        setInputValue('');
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:8000/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messages: [...messages, userMessage].map(msg => ({
                        role: msg.role,
                        content: msg.content
                    })),
                    model: selectedModel,
                    stream: isStreaming
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            if (isStreaming) {
                const reader = response.body?.getReader();
                const decoder = new TextDecoder();
                let aiResponse: Message = {
                    id: (Date.now() + 1).toString(),
                    content: '',
                    role: 'assistant',
                    timestamp: new Date(),
                    model: selectedModel
                };

                setMessages(prev => [...prev, aiResponse]);

                while (reader) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value);
                    const lines = chunk.split('\n');

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const data = line.slice(6);
                            if (data === '[DONE]') {
                                // Save the final message
                                setMessages(prev => {
                                    const updated = [...prev.slice(0, -1), aiResponse];
                                    if (!currentChatId) {
                                        saveChat(updated);
                                    } else {
                                        saveChat(updated);
                                    }
                                    return updated;
                                });
                                break;
                            } else if (data.startsWith('[RATE]')) {
                                // Update tokens per second and other metrics
                                const [_, rate, tokens, time] = data.split(' ');
                                aiResponse.tokensPerSecond = parseFloat(rate);
                                aiResponse.totalTokens = parseInt(tokens);
                                aiResponse.completionTime = parseFloat(time);
                                setMessages(prev => [...prev.slice(0, -1), aiResponse]);
                            } else {
                                // Append content and handle newlines
                                const formattedContent = data
                                    .replace(/\\n/g, '\n')  // Replace \n with actual newlines
                                    .replace(/\\"/g, '"')   // Replace \" with "
                                    .replace(/\\'/g, "'");  // Replace \' with '
                                aiResponse.content += formattedContent;
                                setMessages(prev => [...prev.slice(0, -1), aiResponse]);
                            }
                        }
                    }
                }
            } else {
                const data = await response.json();
                const aiResponse: Message = {
                    id: (Date.now() + 1).toString(),
                    content: data.choices[0].message.content,
                    role: 'assistant',
                    timestamp: new Date(),
                    model: selectedModel,
                    tokensPerSecond: data.calculated_rate?.tokens_per_second || modelSpeeds[selectedModel],
                    totalTokens: data.usage?.total_tokens,
                    completionTime: data.time_info?.completion_time
                };

                setMessages(prev => {
                    const updated = [...prev, aiResponse];
                    if (!currentChatId) {
                        saveChat(updated);
                    } else {
                        saveChat(updated);
                    }
                    return updated;
                });
            }
        } catch (error) {
            console.error('Error sending message:', error);
            // Add error message to chat
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                content: "Sorry, I encountered an error. Please try again.",
                role: 'assistant',
                timestamp: new Date(),
                model: selectedModel
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePromptClick = (prompt: string) => {
        setInputValue(prompt);
    };

    const handleRetryWithModel = async (messageId: string, newModel: string) => {
        // Find the message and its original prompt
        const messageIndex = messages.findIndex(m => m.id === messageId);
        if (messageIndex === -1) return;
        
        const message = messages[messageIndex];
        const userMessage = messages[messageIndex - 1]; // Get the user message that triggered this response
        if (!userMessage) return;

        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:8000/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messages: messages.slice(0, messageIndex).map(msg => ({
                        role: msg.role,
                        content: msg.content
                    })),
                    model: newModel,
                    stream: isStreaming
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            if (isStreaming) {
                const reader = response.body?.getReader();
                const decoder = new TextDecoder();
                let newVersion: MessageVersion = {
                    content: '',
                    model: newModel,
                    timestamp: new Date()
                };

                // Initialize versions array if it doesn't exist
                if (!message.versions) {
                    message.versions = [{
                        content: message.content,
                        model: message.model || '',
                        timestamp: message.timestamp,
                        tokensPerSecond: message.tokensPerSecond,
                        totalTokens: message.totalTokens,
                        completionTime: message.completionTime
                    }];
                    message.currentVersionIndex = 0;
                }

                // Add new version
                message.versions.push(newVersion);
                message.currentVersionIndex = message.versions.length - 1;
                message.content = newVersion.content;
                message.model = newModel;

                setMessages([...messages]);

                while (reader) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value);
                    const lines = chunk.split('\n');

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const data = line.slice(6);
                            if (data === '[DONE]') {
                                setMessages([...messages]);
                                break;
                            } else if (data.startsWith('[RATE]')) {
                                const [_, rate, tokens, time] = data.split(' ');
                                newVersion.tokensPerSecond = parseFloat(rate);
                                newVersion.totalTokens = parseInt(tokens);
                                newVersion.completionTime = parseFloat(time);
                                setMessages([...messages]);
                            } else {
                                const formattedContent = data
                                    .replace(/\\n/g, '\n')
                                    .replace(/\\"/g, '"')
                                    .replace(/\\'/g, "'");
                                newVersion.content += formattedContent;
                                message.content = newVersion.content;
                                setMessages([...messages]);
                            }
                        }
                    }
                }
            } else {
                const data = await response.json();
                const newVersion: MessageVersion = {
                    content: data.choices[0].message.content,
                    model: newModel,
                    timestamp: new Date(),
                    tokensPerSecond: data.calculated_rate?.tokens_per_second || modelSpeeds[newModel],
                    totalTokens: data.usage?.total_tokens,
                    completionTime: data.time_info?.completion_time
                };

                // Initialize versions array if it doesn't exist
                if (!message.versions) {
                    message.versions = [{
                        content: message.content,
                        model: message.model || '',
                        timestamp: message.timestamp,
                        tokensPerSecond: message.tokensPerSecond,
                        totalTokens: message.totalTokens,
                        completionTime: message.completionTime
                    }];
                    message.currentVersionIndex = 0;
                }

                // Add new version
                message.versions.push(newVersion);
                message.currentVersionIndex = message.versions.length - 1;
                message.content = newVersion.content;
                message.model = newModel;
                message.tokensPerSecond = newVersion.tokensPerSecond;
                message.totalTokens = newVersion.totalTokens;
                message.completionTime = newVersion.completionTime;

                setMessages([...messages]);
            }
        } catch (error) {
            console.error('Error retrying message:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                content: "Sorry, I encountered an error while retrying. Please try again.",
                role: 'assistant',
                timestamp: new Date(),
                model: newModel
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVersionChange = (messageId: string, versionIndex: number) => {
        setMessages(prev => prev.map(msg => {
            if (msg.id === messageId && msg.versions) {
                const version = msg.versions[versionIndex];
                return {
                    ...msg,
                    content: version.content,
                    model: version.model,
                    tokensPerSecond: version.tokensPerSecond,
                    totalTokens: version.totalTokens,
                    completionTime: version.completionTime,
                    currentVersionIndex: versionIndex
                };
            }
            return msg;
        }));
    };

    return (
        <div className="flex h-full">
            {/* Sidebar */}
            <ChatSidebar
                chats={chats}
                currentChatId={currentChatId}
                onNewChat={createNewChat}
                onLoadChat={loadChat}
                onDeleteChat={deleteChat}
                onPinChat={pinChat}
            />

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col relative">
                {/* Loading Spinner Overlay */}
                {isChatLoading && (
                    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
                    </div>
                )}
                {/* Header */}
                <div className="bg-black/20 backdrop-blur-lg border-b border-white/10 p-4 flex items-center justify-between">
                    <h1 className="text-white font-semibold">AI Chat Demo</h1>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsStreaming(!isStreaming)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                                isStreaming 
                                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                                    : 'bg-white/10 text-white border border-white/20'
                            }`}
                        >
                            <div className="w-3 h-3 rounded-full bg-current animate-pulse"></div>
                            {isStreaming ? 'Streaming' : 'Standard'}
                        </button>
                        <ModelSelector 
                            selectedModel={selectedModel}
                            onModelChange={setSelectedModel}
                        />
                    </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-6">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center">
                            <div className="mb-8">
                                <h2 className="text-3xl font-bold text-white mb-4">
                                    Ask me anything!
                                </h2>
                                
                                {/* Suggested Prompts */}
                                <div className="space-y-3 max-w-md">
                                    {suggestedPrompts.map((prompt, index) => (
                                        <button
                                            key={index}
                                            onClick={() => handlePromptClick(prompt)}
                                            className="block w-full text-left p-3 bg-white/5 backdrop-blur-lg rounded-lg hover:bg-white/10 transition-all text-gray-300 hover:text-white border border-white/10"
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <MessagesList
                            messages={messages}
                            onRetry={handleRetryWithModel}
                            onVersionChange={handleVersionChange}
                            isLoading={isLoading}
                        />
                    )}
                </div>

                {/* Input Area */}
                <ChatInput
                    inputValue={inputValue}
                    setInputValue={setInputValue}
                    isLoading={isLoading}
                    onSend={handleSendMessage}
                    selectedModel={selectedModel}
                    modelSpeeds={modelSpeeds}
                    isStreaming={isStreaming}
                    setIsStreaming={setIsStreaming}
                />
            </div>
        </div>
    );
}