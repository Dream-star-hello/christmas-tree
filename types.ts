export enum GestureType {
  NONE = 'NONE',
  HOVER = 'HOVER',
  WAVE = 'WAVE',
  MOVE = 'MOVE',
  PINCH = 'PINCH'
}

export interface HandData {
  x: number; // Normalized -1 to 1
  y: number; // Normalized -1 to 1
  isPinching: boolean;
  isPresent: boolean;
  gesture: GestureType;
  pinchDistance: number;
}

export interface Photo {
  id: string;
  url: string;
  caption?: string;
  ratio: number; // Aspect ratio (width / height)
}

export interface GameState {
  activePhotoId: string | null;
  greeting: string | null;
  snowSpeed: number;
  isPlayingMusic: boolean;
  isLoaded: boolean;
  photos: Photo[];
}