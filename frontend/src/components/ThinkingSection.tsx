'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ThinkingSectionProps {
    content: string;
}

const ThinkingSection: React.FC<ThinkingSectionProps> = ({ content }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!content.trim()) return null;

    return (
        <div className="mb-4 border border-white/20 rounded-lg overflow-hidden bg-white/5 backdrop-blur-sm">
        <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full flex items-center gap-2 p-3 text-left text-gray-300 hover:text-white hover:bg-white/10 transition-all"
        >
            {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
            <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
            <span className="font-medium text-sm">Reasoning</span>
        </button>
        
        {isExpanded && (
            <div className="px-3 pb-3 border-t border-white/10">
            <div className="prose prose-invert prose-sm max-w-none text-gray-300">
                <ReactMarkdown>{content}</ReactMarkdown>
            </div>
            </div>
        )}
        </div>
    );
};

export default ThinkingSection;