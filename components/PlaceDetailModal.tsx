import React from 'react';
import type { Place } from '../types';

interface PlaceDetailModalProps {
  place: Place;
  onClose: () => void;
  onAction: (prompt: string) => void;
  onNext: () => void;
}

const FALLBACK_IMAGE_URL = 'https://upload.wikimedia.org/wikipedia/commons/6/6b/No_image_available_600_x_450.svg';

// A reusable component for displaying details in a consistent format
const DetailItem: React.FC<{icon: React.ReactNode, title: string, children: React.ReactNode}> = ({icon, title, children}) => (
    <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center">
            <span className="mr-3 text-amber-500">{icon}</span>
            {title}
        </h3>
        <div className="pl-9 text-gray-600 text-sm">
            {children}
        </div>
    </div>
);

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const TicketIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>
);
const LocationIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
);

const PlaceDetailModal: React.FC<PlaceDetailModalProps> = ({ place, onClose, onAction, onNext }) => {
  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (e.currentTarget.src !== FALLBACK_IMAGE_URL) {
      e.currentTarget.src = FALLBACK_IMAGE_URL;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <header className="p-5 flex justify-between items-center border-b flex-shrink-0">
          <h2 className="text-2xl font-bold text-gray-800">{place.name}</h2>
          <button onClick={onClose} className="bg-gray-100 rounded-full p-2 text-gray-700 hover:bg-gray-200 transition-colors" aria-label="Close details">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="p-6 overflow-y-auto">
          <img
            src={place.image}
            alt={place.name}
            className="w-full h-72 object-cover rounded-xl mb-6 shadow-lg"
            onError={handleError}
          />
          
          <div className="prose max-w-none text-gray-700 mb-8">
            <p>{place.description}</p>
            <p className="text-gray-500">{place.descriptionKannada}</p>
          </div>
          
          <div className="space-y-6">
            <DetailItem icon={<ClockIcon />} title="Timings ⏰">
                <p>{place.timings}</p>
            </DetailItem>

            <DetailItem icon={<TicketIcon />} title="Entry Fee 💵">
                <p>{place.ticketPrice}</p>
            </DetailItem>

            <DetailItem icon={<LocationIcon />} title="Location + Map link 📍">
                <p className="mb-3">{place.location}</p>
                <a href={place.googleMapsLink} target="_blank" rel="noopener noreferrer" className="inline-block text-sm bg-green-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-green-600 transition-colors">
                    View on Google Maps
                </a>
            </DetailItem>
          </div>
        </main>

        {/* Footer */}
        <footer className="p-4 bg-gray-50 rounded-b-2xl border-t mt-auto flex-shrink-0 space-y-4">
            <div>
                <h4 className="font-semibold text-gray-700 mb-2 text-sm">Nearby hotels/food 🍽️</h4>
                 <div className="grid grid-cols-3 gap-2">
                    <button onClick={() => onAction(`What are some good food options near ${place.name}?`)} className="text-sm bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 font-medium py-2 px-3 rounded-lg transition">Food Nearby</button>
                    <button onClick={() => onAction(`Suggest some hotels near ${place.name}`)} className="text-sm bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 font-medium py-2 px-3 rounded-lg transition">Hotels</button>
                    <button onClick={() => onAction(`How can I get to ${place.name}?`)} className="text-sm bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 font-medium py-2 px-3 rounded-lg transition">Transport</button>
                </div>
            </div>
            <button onClick={onNext} className="w-full text-center bg-amber-500 text-white font-semibold py-3 px-6 rounded-lg hover:bg-amber-600 transition-colors">
                Next Place
            </button>
        </footer>
      </div>
    </div>
  );
};

export default PlaceDetailModal;
