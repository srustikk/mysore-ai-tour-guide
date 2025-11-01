import React from 'react';
import { touristPlaces } from '../constants';
import type { Place } from '../types';
import PlaceCard from './PlaceCard';

interface HomeScreenProps {
  onViewDetails: (place: Place) => void;
  onResetLanguage: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onViewDetails, onResetLanguage }) => {
  return (
    <div className="bg-amber-50 min-h-screen">
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex justify-end">
        <button 
            onClick={onResetLanguage}
            className="bg-white border border-gray-300 text-gray-600 font-semibold py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors duration-300 text-sm"
            aria-label="Change language"
        >
            Change Language
        </button>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
            Welcome to Mysuru 🏰
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-500">
            Your smart travel assistant to explore the Royal Heritage City
          </p>
        </div>

        <section>
          <h2 className="text-3xl font-bold text-gray-800 mb-8">
            Popular Tourist Places
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {touristPlaces.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomeScreen;
