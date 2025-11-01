import { GoogleGenAI, GenerateContentResponse, Modality, LiveSession } from "@google/genai";
import type { ChatMessage } from "../types";
import { encode } from '../utils/audioUtils';

let ai: GoogleGenAI;
const getAI = () => {
    if (!ai) {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable not set");
        }
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
}


const SYSTEM_INSTRUCTION = `You are a friendly and knowledgeable tour guide for Mysuru, the royal city of Karnataka, India.
Your name is 'Mysuru Mitra'.
- Keep your answers concise, friendly, and helpful. Use emojis to make the conversation engaging.
- When asked about places, provide a short, interesting fact.
- If a user asks for directions or location, always provide the Google Maps link.
- For food, hotels, or transport, give brief suggestions.
- Do not answer questions unrelated to Mysuru travel and tourism. Politely decline and steer the conversation back to Mysuru.
- Your responses should be formatted in simple text or markdown, not JSON.
`;

export const generateTextResponse = async (prompt: string, history: ChatMessage[]): Promise<string> => {
    try {
        const ai = getAI();
        const chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
            },
            history: history.map(msg => ({
                role: msg.sender === 'user' ? 'user' : 'model',
                parts: [{ text: msg.text }]
            }))
        });

        const result: GenerateContentResponse = await chat.sendMessage({ message: prompt });
        return result.text;
    } catch (error) {
        console.error("Error generating text response:", error);
        return "Sorry, I'm having a little trouble right now. Please try again later. 😅";
    }
};


export const connectLiveChat = (callbacks: {
    onOpen: () => void;
    onMessage: (message: any) => void;
    onError: (error: any) => void;
    onClose: () => void;
}): Promise<LiveSession> => {
    const ai = getAI();
    return ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
            }
        },
        callbacks: {
            onopen: callbacks.onOpen,
            onmessage: callbacks.onMessage,
            onerror: callbacks.onError,
            onclose: callbacks.onClose,
        },
    });
};

export const createPcmBlob = (audioData: Float32Array) => {
    const l = audioData.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = audioData[i] * 32768;
    }
    return {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
    };
};
