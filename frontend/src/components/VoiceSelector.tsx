'use client';

import { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';

interface VoiceSelectorProps {
    onVoiceSelect: (voice: SpeechSynthesisVoice) => void;
    selectedVoice: SpeechSynthesisVoice | null;
    showSelector: boolean;
    onToggleSelector: () => void;
}

// Utility function to find the best available voice
const getBestVoice = (voices: SpeechSynthesisVoice[]) => {
    // Priority order for better quality voices
    const priorities = [
        'neural', 'premium', 'enhanced', 'natural', 'high-quality',
        'google', 'microsoft', 'apple', 'siri', 'cortana'
    ];
    
    const englishVoices = voices.filter(voice => voice.lang.startsWith('en'));
    
    for (const priority of priorities) {
        const voice = englishVoices.find(v => 
            v.name.toLowerCase().includes(priority.toLowerCase())
        );
        if (voice) return voice;
    }
    
    // Fallback to first English voice or any voice
    return englishVoices[0] || voices[0];
};

// Create optimized utterance with voice settings
export const createOptimizedUtterance = (text: string, voice: SpeechSynthesisVoice | null) => {
    const utterance = new SpeechSynthesisUtterance(text);
    
    if (voice) {
        utterance.voice = voice;
    }
    
    // Optimize settings based on voice type
    if (voice?.name.toLowerCase().includes('neural') || 
        voice?.name.toLowerCase().includes('premium')) {
        utterance.rate = 0.85;  // Slower for premium voices
        utterance.pitch = 1.0;
    } else {
        utterance.rate = 0.9;   // Standard rate
        utterance.pitch = 1.1;  // Slightly higher pitch for clarity
    }
    
    utterance.volume = 1.0;
    
    return utterance;
};

export default function VoiceSelector({ 
    onVoiceSelect, 
    selectedVoice, 
    showSelector, 
    onToggleSelector 
}: VoiceSelectorProps) {
    const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

    useEffect(() => {
        const loadVoices = () => {
            const voices = speechSynthesis.getVoices();
            setAvailableVoices(voices);
            
            // Auto-select a good default voice if none selected
            if (!selectedVoice) {
                const preferredVoice = getBestVoice(voices);
                if (preferredVoice) {
                    onVoiceSelect(preferredVoice);
                }
            }
        };

        // Load voices immediately
        loadVoices();
        
        // Also listen for voice changes (some browsers load voices asynchronously)
        speechSynthesis.onvoiceschanged = loadVoices;
        
        return () => {
            speechSynthesis.onvoiceschanged = null;
        };
    }, [selectedVoice, onVoiceSelect]);

    return (
        <>
            <button
                onClick={onToggleSelector}
                className="p-2 rounded-lg text-white transition-all hover:bg-purple-800/60 hover:bg-gradient-to-r hover:from-purple-700/60 hover:to-cyan-700/40"
                title="Select voice"
            >
                <Settings className="w-5 h-5" />
            </button>

            {showSelector && (
                <div className="absolute top-12 right-2 bg-black/90 backdrop-blur-lg rounded-lg shadow-lg border border-white/10 p-2 min-w-[250px] z-10 max-h-64 overflow-y-auto">
                    <div className="text-xs text-gray-400 mb-2 px-2">Select Voice:</div>
                    {availableVoices
                        .filter(voice => voice.lang.startsWith('en')) // Filter to English voices
                        .map((voice, index) => (
                            <button
                                key={index}
                                onClick={() => {
                                    onVoiceSelect(voice);
                                    onToggleSelector();
                                }}
                                className={`w-full text-left px-3 py-2 text-sm rounded-md transition-all ${
                                    selectedVoice?.name === voice.name
                                        ? 'bg-purple-600/50 text-white'
                                        : 'text-gray-300 hover:text-white hover:bg-white/10'
                                }`}
                            >
                                <div className="font-medium">{voice.name}</div>
                                <div className="text-xs text-gray-400">
                                    {voice.lang} • {voice.localService ? 'Local' : 'Network'}
                                </div>
                            </button>
                        ))}
                </div>
            )}
        </>
    );
} 