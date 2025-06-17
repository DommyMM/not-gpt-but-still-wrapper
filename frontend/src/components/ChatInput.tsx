import React from 'react';
import { Send } from 'lucide-react';
import VoiceControls from './VoiceControls';
import ModelSelector from './ModelSelector';

interface ChatInputProps {
    inputValue: string;
    setInputValue: (v: string) => void;
    isLoading: boolean;
    onSend: () => void;
    selectedModel: string;
    modelSpeeds: Record<string, number>;
    isStreaming: boolean;
    setIsStreaming: (v: boolean) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
    inputValue,
    setInputValue,
    isLoading,
    onSend,
    selectedModel,
    modelSpeeds,
    isStreaming,
    setIsStreaming
    }) => (
    <div className="bg-black/20 backdrop-blur-lg border-t border-white/10 p-4">
        <div className="max-w-4xl mx-auto">
        <div className="relative flex items-center gap-2">
            <VoiceControls onVoiceInput={setInputValue} />
            <div className="flex-1 relative">
            <input
                type="text"
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && onSend()}
                placeholder="Type your question here..."
                className="w-full bg-white/10 backdrop-blur-lg text-white placeholder-gray-400 px-4 py-3 pr-12 rounded-xl border border-white/20 focus:border-purple-500 focus:outline-none transition-all"
            />
            <button
                onClick={onSend}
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
        <div className="flex items-center gap-4 mt-2">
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
            <ModelSelector selectedModel={selectedModel} onModelChange={() => {}} />
        </div>
        </div>
    </div>
);

export default ChatInput; 