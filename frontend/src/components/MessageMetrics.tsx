import { RefreshCw, Zap, Hash, Clock } from 'lucide-react';
import React from 'react';

interface MessageMetricsProps {
    model?: string;
    tokensPerSecond?: number;
    totalTokens?: number;
    completionTime?: number;
}

const MessageMetrics: React.FC<MessageMetricsProps> = ({
    model,
    tokensPerSecond,
    totalTokens,
    completionTime
    }) => {
    if (!model) return null;
    return (
        <div className="mt-2 text-xs text-gray-400 flex items-center gap-3">
        <span className="flex items-center gap-1">
            <RefreshCw className="w-3 h-3" />
            {model}
        </span>
        {tokensPerSecond && (
            <span className="flex items-center gap-1">
            <Zap className="w-3 h-3" />
            {tokensPerSecond.toFixed(1)} tok/s
            </span>
        )}
        {totalTokens && (
            <span className="flex items-center gap-1">
            <Hash className="w-3 h-3" />
            {totalTokens} tokens
            </span>
        )}
        {completionTime && (
            <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {completionTime.toFixed(2)}s
            </span>
        )}
        </div>
    );
};

export default MessageMetrics; 