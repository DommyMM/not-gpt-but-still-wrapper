'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, RefreshCw, Volume2, VolumeX, Clock, Zap, Hash } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  model?: string;
  tokensPerSecond?: number;
  totalTokens?: number;
  completionTime?: number;
}

interface MessageVersion {
  content: string;
  model: string;
  timestamp: Date;
  tokensPerSecond?: number;
  totalTokens?: number;
  completionTime?: number;
}

interface MessageBubbleProps {
  message: {
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
    model?: string;
    tokensPerSecond?: number;
    totalTokens?: number;
    completionTime?: number;
    versions?: MessageVersion[];
    currentVersionIndex?: number;
  };
  onRetry?: (newModel: string) => void;
  onVersionChange?: (index: number) => void;
}

export default function MessageBubble({ message, onRetry, onVersionChange }: MessageBubbleProps) {
  const [showActions, setShowActions] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);

  const models = [
    'llama3.1-8b',
    'llama-3.3-70b',
    'qwen-3-32b',
    'llama-4-scout-17b-16e-instruct'
  ];

  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        const utterance = new SpeechSynthesisUtterance(message.content);
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
  };

  const handleRetry = (newModel: string) => {
    if (onRetry) {
      onRetry(newModel);
      setShowModelSelector(false);
    }
  };

  const handleVersionChange = (index: number) => {
    if (onVersionChange) {
      onVersionChange(index);
    }
  };

  const isAI = message.role === 'assistant';
  const hasVersions = message.versions && message.versions.length > 1;

  return (
    <div 
      className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => {
        setShowActions(false);
        setShowModelSelector(false);
      }}
    >
      <div className={`max-w-3xl rounded-2xl p-4 relative ${
        isAI 
          ? 'bg-white/10 backdrop-blur-lg' 
          : 'bg-gradient-to-r from-purple-600 to-cyan-600'
      }`}>
        <div className="prose prose-invert max-w-none">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
        
        {/* Message Actions */}
        {showActions && (
            <div className="absolute top-2 right-2 flex items-center gap-2 bg-purple-950/80 rounded-xl px-2 py-1 z-10">
                <button
                    onClick={handleCopy}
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
                            onClick={handleSpeak}
                            className="p-2 rounded-lg text-white transition-all hover:bg-purple-800/60 hover:bg-gradient-to-r hover:from-purple-700/60 hover:to-cyan-700/40"
                            title={isSpeaking ? "Stop speaking" : "Speak message"}
                        >
                            {isSpeaking ? (
                                <VolumeX className="w-5 h-5" />
                            ) : (
                                <Volume2 className="w-5 h-5" />
                            )}
                        </button>
                    </>
                )}
            </div>
        )}

        {/* Model Selector Dropdown */}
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

        {/* Version Switcher */}
        {hasVersions && message.versions && (
          <div className="mt-2 flex items-center gap-2">
            <div className="text-xs text-gray-400">Version:</div>
            <div className="flex gap-1">
              {message.versions.map((version, index) => (
                <button
                  key={index}
                  onClick={() => handleVersionChange(index)}
                  className={`px-2 py-1 text-xs rounded-md transition-all ${
                    index === message.currentVersionIndex
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {version.model}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Metrics */}
        {isAI && message.model && (
          <div className="mt-2 text-xs text-gray-400 flex items-center gap-3">
            <span className="flex items-center gap-1">
              <RefreshCw className="w-3 h-3" />
              {message.model}
            </span>
            {message.tokensPerSecond && (
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3" />
                {message.tokensPerSecond.toFixed(1)} tok/s
              </span>
            )}
            {message.totalTokens && (
              <span className="flex items-center gap-1">
                <Hash className="w-3 h-3" />
                {message.totalTokens} tokens
              </span>
            )}
            {message.completionTime && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {message.completionTime.toFixed(2)}s
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}