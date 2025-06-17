'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface VoiceControlsProps {
    onVoiceInput: (text: string) => void;
}

export default function VoiceControls({ onVoiceInput }: VoiceControlsProps) {
    const [isListening, setIsListening] = useState(false);
    const [isSupported, setIsSupported] = useState(false);
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        // Check if speech recognition is supported
        if (typeof window !== 'undefined') {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        setIsSupported(!!SpeechRecognition);

        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onstart = () => {
            setIsListening(true);
            };

            recognitionRef.current.onresult = (event: any) => {
            const transcript = Array.from(event.results)
                .map((result: any) => result[0])
                .map((result: any) => result.transcript)
                .join('');

            if (event.results[0].isFinal) {
                onVoiceInput(transcript);
                setIsListening(false);
            }
            };

            recognitionRef.current.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
            };

            recognitionRef.current.onend = () => {
            setIsListening(false);
            };
        }
        }

        return () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        };
    }, [onVoiceInput]);

    const toggleListening = () => {
        if (!recognitionRef.current) return;

        if (isListening) {
        recognitionRef.current.stop();
        } else {
        try {
            recognitionRef.current.start();
        } catch (error) {
            console.error('Error starting speech recognition:', error);
        }
        }
    };

    if (!isSupported) {
        return (
        <button
            disabled
            className="p-3 bg-gray-600 text-gray-400 rounded-lg cursor-not-allowed"
            title="Speech recognition not supported in this browser"
        >
            <MicOff className="w-5 h-5" />
        </button>
        );
    }

    return (
        <button
        onClick={toggleListening}
        className={`p-3 rounded-lg transition-all duration-200 ${
            isListening
            ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
            : 'bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white'
        } backdrop-blur-lg border border-white/20`}
        title={isListening ? 'Stop recording' : 'Start voice input'}
        >
        {isListening ? (
            <MicOff className="w-5 h-5" />
        ) : (
            <Mic className="w-5 h-5" />
        )}
        </button>
    );
}