export interface Message {
    id: string;
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
    model?: string;
    tokensPerSecond?: number;
    totalTokens?: number;
    completionTime?: number;
    versions?: MessageVersion[];
    currentVersionIndex?: number;
    translations?: MessageTranslation[];
}

export interface MessageVersion {
    content: string;
    model: string;
    timestamp: Date;
    tokensPerSecond?: number;
    totalTokens?: number;
    completionTime?: number;
}

export interface MessageTranslation {
    language: string;
    content: string;
    timestamp: Date;
    model?: string;
}

export interface Model {
    id: string;
    name: string;
    speed: number;
    description: string;
}

export interface ChatRequest {
    messages: Array<{
        role: 'user' | 'assistant';
        content: string;
    }>;
    model: string;
    stream: boolean;
    translation?: {
        targetLanguage: string;
        sourceLanguage?: string;
    };
}

export interface ChatResponse {
    message: string;
    model: string;
    tokens_used: number;
    response_time_ms: number;
    translation?: {
        original_text: string;
        translated_text: string;
        source_language: string;
        target_language: string;
    };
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
    { code: 'en-US', name: 'English (US)', voicePrefix: 'en-US' },
    { code: 'en-GB', name: 'English (UK)', voicePrefix: 'en-GB' },
    { code: 'es-ES', name: 'Spanish (Spain)', voicePrefix: 'es-ES' },
    { code: 'es-US', name: 'Spanish (US)', voicePrefix: 'es-US' },
    { code: 'fr-FR', name: 'French', voicePrefix: 'fr-FR' },
    { code: 'de-DE', name: 'German', voicePrefix: 'de-DE' },
    { code: 'it-IT', name: 'Italian', voicePrefix: 'it-IT' },
    { code: 'ja-JP', name: 'Japanese', voicePrefix: 'ja-JP' },
    { code: 'ko-KR', name: 'Korean', voicePrefix: 'ko-KR' },
    { code: 'zh-CN', name: 'Chinese (Simplified)', voicePrefix: 'zh-CN' },
    { code: 'pt-BR', name: 'Portuguese (Brazil)', voicePrefix: 'pt-BR' },
    { code: 'nl-NL', name: 'Dutch', voicePrefix: 'nl-NL' },
    { code: 'ru-RU', name: 'Russian', voicePrefix: 'ru-RU' },
    { code: 'hi-IN', name: 'Hindi', voicePrefix: 'hi-IN' }
] as const;

export type LanguageCode = typeof SUPPORTED_LANGUAGES[number]['code'];