export interface Message {
    id: string;
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
    model?: string;
    tokensPerSecond?: number;
    }
    
    export interface Model {
        id: string;
        name: string;
        speed: number;
        description: string;
    }
    
    export interface ChatRequest {
        message: string;
        model: string;
        conversation_id?: string;
    }
    
    export interface ChatResponse {
        message: string;
        model: string;
        tokens_used: number;
        response_time_ms: number;
    }
    
    export interface TranslationRequest {
        text: string;
        target_language: string;
        source_language?: string;
    }
    
    export interface TranslationResponse {
        original_text: string;
        translated_text: string;
        source_language: string;
        target_language: string;
    }
    
    export interface Conversation {
        id: string;
        title: string;
        created_at: Date;
        updated_at: Date;
        message_count: number;
    }
    
    export const SUPPORTED_LANGUAGES = [
        { code: 'en', name: 'English' },
        { code: 'es', name: 'Spanish' },
        { code: 'fr', name: 'French' },
        { code: 'de', name: 'German' },
        { code: 'it', name: 'Italian' },
        { code: 'ja', name: 'Japanese' },
        { code: 'ko', name: 'Korean' },
        { code: 'zh', name: 'Chinese' },
        { code: 'pt', name: 'Portuguese' },
        { code: 'nl', name: 'Dutch' },
        { code: 'ru', name: 'Russian' },
        { code: 'ar', name: 'Arabic' },
        { code: 'hi', name: 'Hindi' }
    ] as const;