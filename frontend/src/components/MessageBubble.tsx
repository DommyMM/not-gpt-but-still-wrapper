'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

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
          <div className="absolute top-2 right-2 flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 hover:text-white transition-all"
              title="Copy message"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
            </button>
            
            {isAI && (
              <>
                <button
                  onClick={() => setShowModelSelector(!showModelSelector)}
                  className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 hover:text-white transition-all"
                  title="Try with different model"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
                
                <button
                  onClick={handleSpeak}
                  className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 hover:text-white transition-all"
                  title={isSpeaking ? "Stop speaking" : "Speak message"}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isSpeaking ? "M21 12a9 9 0 11-18 0 9 9 0 0118 0z M10 15l-3-3m0 0l3-3m-3 3h12" : "M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 012.728-2.728"} />
                  </svg>
                </button>
              </>
            )}
          </div>
        )}

        {/* Model Selector Dropdown */}
        {showModelSelector && (
          <div className="absolute top-12 right-2 bg-black/90 backdrop-blur-lg rounded-lg shadow-lg border border-white/10 p-2 min-w-[200px]">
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
          <div className="mt-2 text-xs text-gray-400 flex items-center gap-2">
            <span>{message.model}</span>
            {message.tokensPerSecond && (
              <span>• {message.tokensPerSecond.toFixed(1)} tok/s</span>
            )}
            {message.totalTokens && (
              <span>• {message.totalTokens} tokens</span>
            )}
            {message.completionTime && (
              <span>• {message.completionTime.toFixed(2)}s</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}