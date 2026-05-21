import React from 'react';
import Scene from './components/Scene';
import UIOverlay from './components/UIOverlay';
import HandTracker from './components/HandTracker';
import { GameProvider } from './context/GameContext';

const App: React.FC = () => {
  return (
    <GameProvider>
      <div className="w-full h-full relative bg-[#050b14] overflow-hidden">
        <Scene />
        <UIOverlay />
        <HandTracker />
      </div>
    </GameProvider>
  );
};

export default App;