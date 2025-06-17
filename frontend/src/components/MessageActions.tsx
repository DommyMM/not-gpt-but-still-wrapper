import { Copy, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import React from 'react';

interface MessageActionsProps {
    isAI: boolean;
    isSpeaking: boolean;
    onCopy: () => void;
    onRetry: () => void;
    onSpeak: () => void;
    showModelSelector: boolean;
    setShowModelSelector: (v: boolean) => void;
    models: string[];
    handleRetry: (model: string) => void;
}

const MessageActions: React.FC<MessageActionsProps> = ({
    isAI,
    isSpeaking,
    onCopy,
    onRetry,
    onSpeak,
    showModelSelector,
    setShowModelSelector,
    models,
    handleRetry
}) => (
    <>
        <button
        onClick={onCopy}
        className="p-2 rounded-lg text-white transition-all hover:bg-purple-800/60 hover:bg-gradient-to-r hover:from-purple-700/60 hover:to-cyan-700/40"
        title="Copy message"
        >
        <Copy className="w-5 h-5" />
        </button>
        {isAI && (
        <>
            <button
            onClick={() => setShowModelSelector(!showModelSelector)}
            className="p-2 rounded-lg text-white transition-all hover:bg-purple-800/60 hover:bg-gradient-to-r hover:from-purple-700/60 hover:to-cyan-700/40"
            title="Try with different model"
            >
            <RefreshCw className="w-5 h-5" />
            </button>
            <button
            onClick={onSpeak}
            className="p-2 rounded-lg text-white transition-all hover:bg-purple-800/60 hover:bg-gradient-to-r hover:from-purple-700/60 hover:to-cyan-700/40"
            title={isSpeaking ? "Stop speaking" : "Speak message"}
            >
            {isSpeaking ? (
                <VolumeX className="w-5 h-5" />
            ) : (
                <Volume2 className="w-5 h-5" />
            )}
            </button>
            {showModelSelector && (
            <div className="absolute top-12 right-2 bg-black/90 backdrop-blur-lg rounded-lg shadow-lg border border-white/10 p-2 min-w-[200px] z-10">
                <div className="text-xs text-gray-400 mb-2 px-2">Try with model:</div>
                {models.map((model) => (
                <button
                    key={model}
                    onClick={() => handleRetry(model)}
                    className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-md transition-all"
                >
                    {model}
                </button>
                ))}
            </div>
            )}
        </>
        )}
    </>
);

export default MessageActions; 