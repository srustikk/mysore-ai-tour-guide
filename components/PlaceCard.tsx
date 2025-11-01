import React from 'react';
import type { Place } from '../types';

interface PlaceCardProps {
  place: Place;
  onViewDetails: (place: Place) => void;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ place, onViewDetails }) => {
  return (
    <div 
      onClick={() => onViewDetails(place)}
      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 flex flex-col h-full cursor-pointer"
      role="button"
      aria-label={`View details for ${place.name}`}
    >
      <h3 className="text-xl font-bold text-gray-800 mb-2">{place.name}</h3>
      <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-grow">{place.description}</p>
      <button
        className="mt-4 w-full bg-amber-500 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-amber-600 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50"
      >
        View Details
      </button>
    </div>
  );
};

export default PlaceCard;
