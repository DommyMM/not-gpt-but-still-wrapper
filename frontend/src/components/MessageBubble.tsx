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

interface MessageBubbleProps {
  message: {
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
    model?: string;
    tokensPerSecond?: number;
    totalTokens?: number;
    completionTime?: number;
  };
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const [showActions, setShowActions] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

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

  const handleTranslate = () => {
    // TODO: Implement translation
    console.log('Translate:', message.content);
  };

  const isAI = message.role === 'assistant';

  return (
    <div className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
      <div className={`max-w-3xl rounded-2xl p-4 ${
        isAI 
          ? 'bg-white/10 backdrop-blur-lg' 
          : 'bg-gradient-to-r from-purple-600 to-cyan-600'
      }`}>
        <div className="prose prose-invert max-w-none">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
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