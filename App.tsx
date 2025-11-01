import React, { useState, useEffect, useCallback } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import HomeScreen from './components/HomeScreen';
import PlaceDetailModal from './components/PlaceDetailModal';
import Chatbot from './components/Chatbot';
import LiveChat from './components/LiveChat';
import { generateTextResponse } from './services/geminiService';
import type { Place, ChatMessage } from './types';
import { ChatMode } from './types';
import { touristPlaces } from './constants';

const APP_LANGUAGE_KEY = 'mysuru-tour-guide-language';

const App: React.FC = () => {
  const [language, setLanguage] = useState<string | null>(null);
  const [chatPosition, setChatPosition] = useState<{top: number, left: number} | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatMode, setChatMode] = useState<ChatMode>(ChatMode.TEXT);

  useEffect(() => {
    const savedLanguage = localStorage.getItem(APP_LANGUAGE_KEY);
    if (savedLanguage) {
      setLanguage(savedLanguage);
    }
  }, []);

  useEffect(() => {
    if (language) {
      setMessages([
        {
          id: Date.now(),
          text: `Hello! I'm your Mysuru tour guide. How can I help you explore our beautiful city today? 🏰`,
          sender: 'bot',
        },
      ]);
    }
  }, [language]);

  const handleLanguageSelect = (lang: string) => {
    localStorage.setItem(APP_LANGUAGE_KEY, lang);
    setLanguage(lang);
  };

  const handleResetLanguage = () => {
    localStorage.removeItem(APP_LANGUAGE_KEY);
    setLanguage(null);
    setMessages([]);
  };

  const handleSelectPlace = (place: Place) => {
    setSelectedPlace(place);
  };

  const handleCloseModal = () => {
    setSelectedPlace(null);
  };

  const handleNextPlace = () => {
    if (selectedPlace) {
        const currentIndex = touristPlaces.findIndex(p => p.id === selectedPlace.id);
        const nextIndex = (currentIndex + 1) % touristPlaces.length;
        setSelectedPlace(touristPlaces[nextIndex]);
    }
  };

  const handleSendMessage = useCallback(async (text: string) => {
    const userMessage: ChatMessage = {
      id: Date.now(),
      text,
      sender: 'user',
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const botResponseText = await generateTextResponse(text, messages);
      const botMessage: ChatMessage = {
        id: Date.now() + 1,
        text: botResponseText,
        sender: 'bot',
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Failed to get response from Gemini", error);
      const errorMessage: ChatMessage = {
        id: Date.now() + 1,
        text: "I'm sorry, I encountered an error. Please try again.",
        sender: 'bot',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [messages]);

  const handleModalAction = (prompt: string) => {
    handleSendMessage(prompt);
    handleCloseModal();
  };

  if (!language) {
    return <WelcomeScreen onLanguageSelect={handleLanguageSelect} />;
  }

  return (
    <div className="relative pb-24 min-h-screen">
      <HomeScreen onViewDetails={handleSelectPlace} onResetLanguage={handleResetLanguage} />
      
      {chatMode === ChatMode.TEXT ? (
        <Chatbot messages={messages} onSendMessage={handleSendMessage} isLoading={isLoading} setChatMode={setChatMode} position={chatPosition} setPosition={setChatPosition} />
      ) : (
        <LiveChat setChatMode={setChatMode} position={chatPosition} setPosition={setChatPosition} />
      )}
      
      {selectedPlace && (
        <PlaceDetailModal 
          place={selectedPlace} 
          onClose={handleCloseModal} 
          onAction={handleModalAction}
          onNext={handleNextPlace}
        />
      )}
    </div>
  );
};

export default App;
