import React, { useState, useEffect, useRef, useCallback } from 'react';
import { connectLiveChat, createPcmBlob } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audioUtils';
import type { LiveSession } from "@google/genai";
import { ChatMode } from '../types';

interface LiveChatProps {
    setChatMode: (mode: ChatMode) => void;
    position: { top: number; left: number } | null;
    setPosition: React.Dispatch<React.SetStateAction<{ top: number; left: number } | null>>;
}

enum ConnectionState {
    IDLE,
    CONNECTING,
    CONNECTED,
    DISCONNECTED,
    ERROR
}

const LiveChat: React.FC<LiveChatProps> = ({ setChatMode, position, setPosition }) => {
    const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.IDLE);
    const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const chatWindowRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const dragStartPos = useRef({ x: 0, y: 0 });
    const initialElemPos = useRef({ top: 0, left: 0 });


    const cleanup = useCallback(() => {
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }
        if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
            inputAudioContextRef.current.close();
        }
        if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
            outputAudioContextRef.current.close();
        }
        if (sessionPromiseRef.current) {
            sessionPromiseRef.current.then(session => session.close());
            sessionPromiseRef.current = null;
        }
        setConnectionState(ConnectionState.DISCONNECTED);
    }, []);

    const startConversation = async () => {
        if (connectionState === ConnectionState.CONNECTED) return;
        
        setConnectionState(ConnectionState.CONNECTING);
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;

            inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            
            nextStartTimeRef.current = 0;

            const sessionPromise = connectLiveChat({
                onOpen: () => {
                    setConnectionState(ConnectionState.CONNECTED);
                    const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
                    const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
                    scriptProcessorRef.current = scriptProcessor;

                    scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                        const pcmBlob = createPcmBlob(inputData);
                        
                        sessionPromiseRef.current?.then((session) => {
                            session.sendRealtimeInput({ media: pcmBlob });
                        });
                    };
                    source.connect(scriptProcessor);
                    scriptProcessor.connect(inputAudioContextRef.current!.destination);
                },
                onMessage: async (message) => {
                    const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
                    if (base64Audio) {
                        const audioBuffer = await decodeAudioData(
                            decode(base64Audio),
                            outputAudioContextRef.current!,
                            24000,
                            1
                        );

                        const sourceNode = outputAudioContextRef.current!.createBufferSource();
                        sourceNode.buffer = audioBuffer;
                        sourceNode.connect(outputAudioContextRef.current!.destination);

                        const currentTime = outputAudioContextRef.current!.currentTime;
                        const startTime = Math.max(currentTime, nextStartTimeRef.current);
                        sourceNode.start(startTime);
                        nextStartTimeRef.current = startTime + audioBuffer.duration;
                    }
                },
                onError: (e) => {
                    console.error("Live chat error:", e);
                    setConnectionState(ConnectionState.ERROR);
                    cleanup();
                },
                onClose: () => {
                   setConnectionState(ConnectionState.IDLE);
                   cleanup();
                },
            });
            sessionPromiseRef.current = sessionPromise;

        } catch (err) {
            console.error('Failed to get user media', err);
            setConnectionState(ConnectionState.ERROR);
        }
    };

    const stopConversation = () => {
        cleanup();
        setConnectionState(ConnectionState.IDLE);
    };

    useEffect(() => {
        return () => cleanup();
    }, [cleanup]);
    
    const handleMouseDown = (e: React.MouseEvent<HTMLElement>) => {
        if (e.button !== 0 || !chatWindowRef.current) return;
        
        setIsDragging(true);
        
        const rect = chatWindowRef.current.getBoundingClientRect();
        initialElemPos.current = { top: rect.top, left: rect.left };
        dragStartPos.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!isDragging) return;

        const dx = e.clientX - dragStartPos.current.x;
        const dy = e.clientY - dragStartPos.current.y;
        
        const newTop = initialElemPos.current.top + dy;
        const newLeft = initialElemPos.current.left + dx;

        if (chatWindowRef.current) {
            const parentRect = document.body.getBoundingClientRect();
            const chatRect = chatWindowRef.current.getBoundingClientRect();

            const boundedTop = Math.max(0, Math.min(newTop, parentRect.height - chatRect.height));
            const boundedLeft = Math.max(0, Math.min(newLeft, parentRect.width - chatRect.width));
            
            setPosition({ top: boundedTop, left: boundedLeft });
        }
    }, [isDragging, setPosition]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
    }, []);

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        } else {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, handleMouseMove, handleMouseUp]);

    const getPositionStyles = (): React.CSSProperties => {
        const style: React.CSSProperties = {};
        if (position) {
            style.top = `${position.top}px`;
            style.left = `${position.left}px`;
            style.bottom = 'auto';
            style.right = 'auto';
        }
        if (isDragging) {
            style.userSelect = 'none';
        }
        return style;
    };

    const getPositionClasses = () => {
        return position ? '' : 'bottom-4 right-4';
    };

    const getButtonContent = () => {
        switch (connectionState) {
            case ConnectionState.CONNECTING:
                return (
                    <>
                        <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Connecting...
                    </>
                );
            case ConnectionState.CONNECTED:
                return 'Stop Conversation';
            case ConnectionState.ERROR:
                 return 'Retry Connection';
            default:
                return 'Start Voice Chat';
        }
    };

    return (
        <div
            ref={chatWindowRef}
            className={`fixed w-[calc(100%-2rem)] max-w-md bg-white rounded-2xl shadow-xl border border-gray-200 flex flex-col h-[60vh] z-40 ${getPositionClasses()}`}
            style={getPositionStyles()}
        >
            <header
                onMouseDown={handleMouseDown}
                className="flex items-center justify-between p-4 border-b bg-gray-50 rounded-t-2xl cursor-move"
            >
                <h2 className="text-lg font-semibold text-gray-800">Mysuru Mitra Voice</h2>
                <button onClick={() => setChatMode(ChatMode.TEXT)} className="p-2 rounded-full hover:bg-gray-200 transition-colors cursor-pointer" title="Switch to Text Chat">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                </button>
            </header>
            <div className="flex-1 p-4 flex flex-col items-center justify-center bg-gray-100">
                 <div className={`relative w-32 h-32 rounded-full flex items-center justify-center transition-colors duration-300 ${connectionState === ConnectionState.CONNECTED ? 'bg-green-100' : 'bg-amber-100'}`}>
                    <div className={`absolute inset-0 rounded-full ${connectionState === ConnectionState.CONNECTED ? 'bg-green-200 animate-pulse' : 'bg-amber-200'}`} style={{ animationDuration: '2s' }}></div>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-16 w-16 z-10 transition-colors duration-300 ${connectionState === ConnectionState.CONNECTED ? 'text-green-500' : 'text-amber-500'}`} viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93V14a1 1 0 00-1-1H4a1 1 0 00-1 1v.07A7.001 7.001 0 0010 18a7.001 7.001 0 005-2.93z" clipRule="evenodd" />
                    </svg>
                </div>
                 <p className="mt-6 text-gray-600 text-center">
                    {connectionState === ConnectionState.CONNECTED ? 'Listening... I\'m here to help!' : 'Press the button to start a voice chat.'}
                </p>
                {connectionState === ConnectionState.ERROR && <p className="mt-2 text-red-500 text-sm">Connection failed. Please check permissions and try again.</p>}
            </div>
            <div className="p-4 border-t">
                <button
                    onClick={connectionState === ConnectionState.CONNECTED ? stopConversation : startConversation}
                    disabled={connectionState === ConnectionState.CONNECTING}
                    className={`w-full flex items-center justify-center font-semibold py-3 px-4 rounded-lg text-white transition-colors duration-300 ${connectionState === ConnectionState.CONNECTED ? 'bg-red-500 hover:bg-red-600' : 'bg-amber-500 hover:bg-amber-600'} disabled:bg-gray-400`}
                >
                    {getButtonContent()}
                </button>
            </div>
        </div>
    );
};

export default LiveChat;
