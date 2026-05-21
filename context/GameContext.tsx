import React, { createContext, useContext, useRef, useState, useCallback } from 'react';
import { HandData, GestureType, GameState } from '../types';
import { PHOTOS } from '../constants';

interface GameContextType {
  handRef: React.MutableRefObject<HandData>;
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  triggerGreeting: () => void;
  toggleMusic: () => void;
  updatePhoto: (id: string, newUrl: string) => void;
  updatePhotoCaption: (id: string, caption: string) => void;
}

const defaultHandData: HandData = {
  x: 0,
  y: 0,
  isPinching: false,
  isPresent: false,
  gesture: GestureType.NONE,
  pinchDistance: 0
};

const GameContext = createContext<GameContextType | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const handRef = useRef<HandData>({ ...defaultHandData });
  const [gameState, setGameState] = useState<GameState>({
    activePhotoId: null,
    greeting: null,
    snowSpeed: 1.0,
    isPlayingMusic: false,
    isLoaded: false,
    photos: PHOTOS, // Initialize with default constants
  });

  const triggerGreeting = useCallback(() => {
    // Only set if not already showing
    setGameState(prev => {
      if (prev.greeting) return prev;
      const randomGreeting = ["Merry Christmas!", "Joy to the World!", "Happy Holidays!"][Math.floor(Math.random() * 3)];
      return { ...prev, greeting: randomGreeting };
    });
    
    // Clear after 3 seconds
    setTimeout(() => {
      setGameState(prev => ({ ...prev, greeting: null }));
    }, 3000);
  }, []);

  const toggleMusic = useCallback(() => {
    setGameState(prev => ({ ...prev, isPlayingMusic: !prev.isPlayingMusic }));
  }, []);

  const updatePhoto = useCallback((id: string, newUrl: string) => {
    setGameState(prev => ({
      ...prev,
      photos: prev.photos.map(p => p.id === id ? { ...p, url: newUrl } : p)
    }));
  }, []);

  const updatePhotoCaption = useCallback((id: string, caption: string) => {
    setGameState(prev => ({
      ...prev,
      photos: prev.photos.map(p => p.id === id ? { ...p, caption } : p)
    }));
  }, []);

  return (
    <GameContext.Provider value={{ 
        handRef, 
        gameState, 
        setGameState, 
        triggerGreeting, 
        toggleMusic, 
        updatePhoto,
        updatePhotoCaption 
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within GameProvider");
  return context;
};