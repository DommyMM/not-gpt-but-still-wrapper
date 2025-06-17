'use client';

import { useState } from 'react';
import { ChevronDown, Zap } from 'lucide-react';

interface Model {
    id: string;
    name: string;
    speed: number;
    description: string;
}

interface ModelSelectorProps {
    selectedModel: string;
    onModelChange: (modelId: string) => void;
}

const models: Model[] = [
    {
        id: 'llama3.1-8b',
        name: 'Llama 3.1 8B',
        speed: 2200,
        description: 'Fast & Balanced'
    },
    {
        id: 'llama-3.3-70b',
        name: 'Llama 3.3 70B',
        speed: 2100,
        description: 'Most Powerful'
    },
    {
        id: 'qwen-3-32b',
        name: 'Qwen 3 32B',
        speed: 2100,
        description: 'Advanced Reasoning'
    },
    {
        id: 'llama-4-scout-17b-16e-instruct',
        name: 'Llama 4 Scout',
        speed: 2600,
        description: 'Fastest Response'
    }
    ];

    export default function ModelSelector({ selectedModel, onModelChange }: ModelSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    
    const currentModel = models.find(m => m.id === selectedModel) || models[0];

    return (
        <div className="relative">
        <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 bg-white/10 backdrop-blur-lg text-white px-3 py-2 rounded-lg hover:bg-white/20 transition-all border border-white/20"
        >
            <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="font-medium">{currentModel.name}</span>
            <span className="text-xs text-cyan-400">({currentModel.speed} tok/s)</span>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
            <>
            {/* Backdrop */}
            <div 
                className="fixed inset-0 z-10"
                onClick={() => setIsOpen(false)}
            />
            
            {/* Dropdown */}
            <div className="absolute top-full right-0 mt-2 w-80 bg-black/90 backdrop-blur-xl rounded-xl border border-white/20 shadow-2xl z-20 overflow-hidden">
                <div className="p-3 border-b border-white/10">
                <h3 className="text-white font-semibold text-sm">Select AI Model</h3>
                <p className="text-gray-400 text-xs">Choose the best model for your task</p>
                </div>
                
                <div className="max-h-64 overflow-y-auto">
                {models.map((model) => (
                    <button
                    key={model.id}
                    onClick={() => {
                        onModelChange(model.id);
                        setIsOpen(false);
                    }}
                    className={`w-full text-left p-3 hover:bg-white/10 transition-all border-l-2 ${
                        selectedModel === model.id 
                        ? 'border-purple-500 bg-white/5' 
                        : 'border-transparent'
                    }`}
                    >
                    <div className="flex items-center justify-between">
                        <div>
                        <div className="text-white font-medium text-sm">{model.name}</div>
                        <div className="text-gray-400 text-xs">{model.description}</div>
                        </div>
                        <div className="text-right">
                        <div className="text-cyan-400 font-semibold text-sm">{model.speed}</div>
                        <div className="text-gray-500 text-xs">tokens/sec</div>
                        </div>
                    </div>
                    </button>
                ))}
                </div>
                
                <div className="p-3 border-t border-white/10 bg-black/50">
                <p className="text-xs text-gray-500">
                    Speed may vary based on prompt complexity and server load
                </p>
                </div>
            </div>
            </>
        )}
        </div>
    );
}