export interface Place {
  id: number;
  name: string;
  description: string;
  descriptionKannada: string;
  image: string;
  timings: string;
  ticketPrice: string;
  location: string;
  highlights: string[];
  googleMapsLink: string;
}

export interface ChatMessage {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  place?: Place;
}

export enum ChatMode {
  TEXT,
  VOICE,
}
