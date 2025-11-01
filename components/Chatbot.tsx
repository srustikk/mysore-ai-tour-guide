import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { ChatMessage } from '../types';
import { ChatMode } from '../types';

const UserIcon = () => (
    <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm">
      You
    </div>
);

const BotIcon = () => (
    <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-white">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
        </svg>
    </div>
);

interface ChatbotProps {
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
    setChatMode: (mode: ChatMode) => void;
    position: { top: number; left: number } | null;
    setPosition: React.Dispatch<React.SetStateAction<{ top: number; left: number } | null>>;
}

const Chatbot: React.FC<ChatbotProps> = ({ messages, onSendMessage, isLoading, setChatMode, position, setPosition }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatWindowRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const dragStartPos = useRef({ x: 0, y: 0 });
    const initialElemPos = useRef({ top: 0, left: 0 });

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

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
                <h2 className="text-lg font-semibold text-gray-800">Mysuru Mitra Chat</h2>
                 <button onClick={() => setChatMode(ChatMode.VOICE)} className="p-2 rounded-full hover:bg-gray-200 transition-colors cursor-pointer" title="Switch to Voice Chat">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                </button>
            </header>
            <div className="flex-1 p-4 overflow-y-auto bg-gray-100">
                <div className="space-y-4">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                            {msg.sender === 'bot' && <BotIcon />}
                            <div className={`max-w-xs md:max-w-sm rounded-xl px-4 py-2 ${msg.sender === 'user' ? 'bg-amber-500 text-white' : 'bg-white text-gray-800'}`}>
                                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                            </div>
                            {msg.sender === 'user' && <UserIcon />}
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex items-start gap-3">
                            <BotIcon />
                            <div className="max-w-xs md:max-w-sm rounded-xl px-4 py-2 bg-white text-gray-800">
                               <div className="flex items-center space-x-1">
                                    <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                    <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                    <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
                               </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            <form onSubmit={handleSend} className="p-4 border-t flex items-center gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about Mysuru..."
                    className="flex-1 w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500"
                    disabled={isLoading}
                />
                <button type="submit" disabled={isLoading || !input.trim()} className="bg-amber-500 text-white rounded-full p-2.5 disabled:bg-gray-300 hover:bg-amber-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                    </svg>
                </button>
            </form>
        </div>
    );
};

export default Chatbot;
