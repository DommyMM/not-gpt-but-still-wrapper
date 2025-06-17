'use client';

import { useState, useEffect, useRef } from 'react';
import { Mic, Send, Plus, Loader2 } from 'lucide-react';
import MessageBubble from './MessageBubble';
import ModelSelector from './ModelSelector';
import VoiceControls from './VoiceControls';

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
            <div className="w-64 bg-black/20 backdrop-blur-lg border-r border-white/10 flex flex-col">
                {/* New Chat Button */}
                <div className="p-4">
                    <button 
                        onClick={createNewChat}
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
                                    onClick={() => loadChat(chat.id)}
                                >
                                    {chat.messages[0]?.content || 'New Chat'}
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteChat(chat.id);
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
                        <div className="space-y-6 max-w-4xl mx-auto">
                            {messages.map((message) => (
                                <MessageBubble 
                                    key={message.id} 
                                    message={message}
                                    onRetry={(newModel) => handleRetryWithModel(message.id, newModel)}
                                    onVersionChange={(index) => handleVersionChange(message.id, index)}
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
                    )}
                </div>

                {/* Input Area */}
                <div className="bg-black/20 backdrop-blur-lg border-t border-white/10 p-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="relative flex items-center gap-2">
                            <VoiceControls onVoiceInput={setInputValue} />
                            
                            <div className="flex-1 relative">
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Type your question here..."
                                    className="w-full bg-white/10 backdrop-blur-lg text-white placeholder-gray-400 px-4 py-3 pr-12 rounded-xl border border-white/20 focus:border-purple-500 focus:outline-none transition-all"
                                />
                                
                                <button
                                    onClick={handleSendMessage}
                                    disabled={!inputValue.trim() || isLoading}
                                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-purple-600 to-cyan-600 text-white p-2 rounded-lg hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                            <span>Press Enter to send</span>
                            <span>Speed: {modelSpeeds[selectedModel] || 2200} tokens/second</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}