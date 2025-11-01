import React from 'react';

interface WelcomeScreenProps {
  onLanguageSelect: (language: string) => void;
}

const languages = ['English', 'ಕನ್ನಡ', 'हिन्दी', 'తెలుగు'];

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onLanguageSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white p-6 text-center">
      <div className="max-w-md w-full">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
          Mysuru AI Tour Guide
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Welcome! Please select your preferred language.
        </p>
        <div className="grid grid-cols-2 gap-4">
          {languages.map((lang) => (
            <button
              key={lang}
              onClick={() => onLanguageSelect(lang)}
              className="bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50"
            >
              {lang}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
