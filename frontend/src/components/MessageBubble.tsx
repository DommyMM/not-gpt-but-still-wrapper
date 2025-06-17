'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import MessageActions from './MessageActions';
import MessageMetrics from './MessageMetrics';
import VersionSwitcher from './VersionSwitcher';
import ThinkingSection from './ThinkingSection';
import VoiceSelector, { createOptimizedUtterance } from './VoiceSelector';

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

// Function to parse thinking content from message
const parseThinkingContent = (content: string) => {
  const thinkingRegex = /<think>([\s\S]*?)<\/think>/i;
  const match = content.match(thinkingRegex);
  
  if (match) {
    const thinkingContent = match[1].trim();
    const mainContent = content.replace(thinkingRegex, '').trim();
    return { thinkingContent, mainContent };
  }
  
  return { thinkingContent: '', mainContent: content };
};

export default function MessageBubble({ message, onRetry, onVersionChange }: MessageBubbleProps) {
  const [showActions, setShowActions] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showVoiceSelector, setShowVoiceSelector] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);

  // Parse thinking content
  const { thinkingContent, mainContent } = parseThinkingContent(message.content);

  // isAI: This boolean is true if the message is from the assistant (AI), and false if from the user.
  // It is used to determine which actions/metrics to show and how to style the bubble.
  const isAI = message.role === 'assistant';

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
        const utterance = createOptimizedUtterance(mainContent, selectedVoice);
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  const handleCopy = () => {
    // Copy the full content including thinking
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

  const hasVersions = message.versions && message.versions.length > 1;

  return (
    <div 
      className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => {
        setShowActions(false);
        setShowModelSelector(false);
        setShowVoiceSelector(false);
      }}
    >
      <div className={`max-w-3xl rounded-2xl p-4 relative ${
        isAI 
          ? 'bg-white/10 backdrop-blur-lg' 
          : 'bg-gradient-to-r from-purple-600 to-cyan-600'
      }`}>
        {/* Thinking Section - only show for AI messages with thinking content */}
        {isAI && thinkingContent && (
          <ThinkingSection content={thinkingContent} />
        )}

        {/* Main Content */}
        <div className="prose prose-invert max-w-none">
          <ReactMarkdown>{mainContent}</ReactMarkdown>
        </div>
        
        {/* Message Actions */}
        {showActions && (
          <div className="absolute top-2 right-2 flex items-center gap-2 bg-purple-950/80 rounded-xl px-2 py-1 z-10">
            <MessageActions
              isAI={isAI}
              isSpeaking={isSpeaking}
              onCopy={handleCopy}
              onRetry={() => setShowModelSelector(!showModelSelector)}
              onSpeak={handleSpeak}
              showModelSelector={showModelSelector}
              setShowModelSelector={setShowModelSelector}
              models={models}
              handleRetry={handleRetry}
            />
            {isAI && (
              <VoiceSelector
                selectedVoice={selectedVoice}
                onVoiceSelect={setSelectedVoice}
                showSelector={showVoiceSelector}
                onToggleSelector={() => setShowVoiceSelector(!showVoiceSelector)}
              />
            )}
          </div>
        )}

        {/* Version Switcher */}
        <VersionSwitcher
          versions={message.versions || []}
          currentVersionIndex={message.currentVersionIndex || 0}
          onVersionChange={handleVersionChange}
        />

        {/* Metrics */}
        <MessageMetrics
          model={message.model}
          tokensPerSecond={message.tokensPerSecond}
          totalTokens={message.totalTokens}
          completionTime={message.completionTime}
        />
      </div>
    </div>
  );
}