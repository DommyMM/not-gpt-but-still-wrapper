'use client';

import { useState } from 'react';
import { Volume2, Copy, Languages, MoreHorizontal } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  model?: string;
  tokensPerSecond?: number;
}

interface MessageBubbleProps {
  message: Message;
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

  return (
    <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`max-w-[80%] group relative ${
          message.role === 'user' 
            ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white rounded-2xl rounded-tr-sm' 
            : 'bg-white/10 backdrop-blur-lg text-white rounded-2xl rounded-tl-sm border border-white/20'
        } px-4 py-3`}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        {/* Message Content */}
        <div className="whitespace-pre-wrap break-words">
          {message.content}
        </div>

        {/* Message Metadata */}
        <div className="flex items-center justify-between mt-2 text-xs opacity-70">
          <span>
            {message.timestamp.toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
          
          {message.model && message.tokensPerSecond && (
            <span className="text-cyan-300">
              {message.model} • {message.tokensPerSecond} tok/s
            </span>
          )}
        </div>

        {/* Action Buttons */}
        {showActions && message.role === 'assistant' && (
          <div className="absolute -right-2 top-0 transform translate-x-full flex flex-col gap-1 bg-black/80 backdrop-blur-lg rounded-lg p-1 border border-white/20">
            <button
              onClick={handleSpeak}
              className={`p-2 rounded hover:bg-white/20 transition-colors ${
                isSpeaking ? 'text-green-400' : 'text-gray-300'
              }`}
              title="Speak"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            
            <button
              onClick={handleCopy}
              className="p-2 rounded hover:bg-white/20 transition-colors text-gray-300"
              title="Copy"
            >
              <Copy className="w-4 h-4" />
            </button>
            
            <button
              onClick={handleTranslate}
              className="p-2 rounded hover:bg-white/20 transition-colors text-gray-300"
              title="Translate"
            >
              <Languages className="w-4 h-4" />
            </button>
            
            <button
              className="p-2 rounded hover:bg-white/20 transition-colors text-gray-300"
              title="More"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}