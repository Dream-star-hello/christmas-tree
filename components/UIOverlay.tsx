import React, { useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Hand, Music, Loader2, Sparkles, Move, MousePointerClick, Upload, X, PenLine, Info } from 'lucide-react';
import { MUSIC_URL } from '../constants';

const UIOverlay: React.FC = () => {
  const { gameState, setGameState, handRef, toggleMusic, updatePhoto, updatePhotoCaption } = useGame();
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentPhoto = gameState.activePhotoId 
    ? gameState.photos.find(p => p.id === gameState.activePhotoId) 
    : null;

  useEffect(() => {
    if (audioRef.current) {
        if (gameState.isPlayingMusic) {
            audioRef.current.play().catch(e => console.log("Audio play failed (interaction needed)", e));
        } else {
            audioRef.current.pause();
        }
    }
  }, [gameState.isPlayingMusic]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && gameState.activePhotoId) {
          const reader = new FileReader();
          reader.onload = (event) => {
              if (event.target?.result) {
                  updatePhoto(gameState.activePhotoId!, event.target.result as string);
              }
          };
          reader.readAsDataURL(file);
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="absolute inset-0 z-10 pointer-events-none select-none overflow-hidden">
      <audio ref={audioRef} src={MUSIC_URL} loop />

      {/* Loading Screen */}
      {!gameState.isLoaded && (
        <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center text-white z-50 px-4 text-center">
          <Loader2 className="w-12 h-12 animate-spin mb-4 text-green-500" />
          <h2 className="text-2xl font-bold mb-2 christmas-font text-yellow-400">Loading Magic...</h2>
          <p className="text-gray-400 text-sm">Please allow camera access for hand gestures.</p>
        </div>
      )}

      {/* Greeting Overlay (Wave Effect) */}
      {gameState.greeting && (
         <div className="absolute inset-0 flex items-center justify-center z-40 animate-bounce pointer-events-none">
            <h1 className="text-5xl md:text-8xl text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-400 to-green-500 font-bold christmas-font drop-shadow-[0_5px_5px_rgba(255,255,255,0.5)] p-4 text-center leading-tight">
                {gameState.greeting}
            </h1>
         </div>
      )}

      {/* Header Controls */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start pointer-events-auto bg-gradient-to-b from-black/60 to-transparent">
         {/* Music Toggle */}
         <button 
            onClick={toggleMusic}
            className={`flex items-center gap-2 px-3 py-2 rounded-full backdrop-blur-md border transition-all duration-300
                ${gameState.isPlayingMusic ? 'bg-green-600/60 border-green-400 text-white shadow-[0_0_10px_rgba(74,222,128,0.4)]' : 'bg-black/40 border-white/20 text-gray-300'}`}
         >
            <Music className={`w-4 h-4 ${gameState.isPlayingMusic ? 'animate-pulse' : ''}`} />
            <span className="text-xs font-semibold">{gameState.isPlayingMusic ? 'ON' : 'OFF'}</span>
         </button>

         {/* Title (Mobile Friendly) */}
         <div className="text-center hidden md:block">
            <h1 className="text-white christmas-font text-2xl tracking-widest text-yellow-100/80">AR Christmas</h1>
         </div>

         {/* Instructions Icon for Mobile (since sidebar is hidden) */}
         <div className="md:hidden">
             <div className="bg-black/40 p-2 rounded-full border border-white/20">
                <Info className="w-4 h-4 text-white" />
             </div>
         </div>
      </div>

      {/* Desktop Instructions Sidebar */}
      <div className="absolute top-20 left-4 hidden md:block pointer-events-auto">
         <div className="bg-black/30 backdrop-blur-md p-4 rounded-xl border border-white/10 text-white max-w-xs transition-opacity hover:bg-black/50">
            <h3 className="font-bold text-base mb-3 flex items-center gap-2 text-yellow-400">
                <Sparkles className="w-4 h-4" /> Gestures
            </h3>
            <ul className="space-y-3 text-xs text-gray-200">
                <li className="flex items-center gap-2"><Hand className="w-3 h-3 text-green-400" /> Raise hand to start</li>
                <li className="flex items-center gap-2"><Move className="w-3 h-3 text-blue-400" /> Move L/R to Rotate</li>
                <li className="flex items-center gap-2"><MousePointerClick className="w-3 h-3 text-yellow-400" /> Pinch to Select Photo</li>
                <li className="flex items-center gap-2"><span className="text-lg leading-none">👋</span> Wave for Surprise</li>
            </ul>
         </div>
      </div>

      {/* Active Photo Mode UI */}
      {gameState.activePhotoId && currentPhoto && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end pb-8 pointer-events-none bg-black/20 backdrop-blur-[2px]">
            <div className="w-full max-w-md mx-auto px-4 flex flex-col gap-3 pointer-events-auto animate-in slide-in-from-bottom-10 duration-300">
                
                {/* Caption Input */}
                <div className="relative group w-full">
                    <PenLine className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                        type="text"
                        maxLength={30}
                        placeholder="Write a wish..."
                        className="w-full bg-black/80 border border-white/30 rounded-2xl pl-10 pr-4 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 text-center transition-all shadow-xl"
                        value={currentPhoto.caption || ''}
                        onChange={(e) => updatePhotoCaption(currentPhoto.id, e.target.value)}
                    />
                </div>

                <input 
                    ref={fileInputRef}
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleFileChange}
                />
                
                <div className="flex gap-3 h-14">
                     <button 
                        onClick={() => setGameState(prev => ({ ...prev, activePhotoId: null, snowSpeed: 1.0 }))}
                        className="flex-1 flex justify-center items-center gap-2 rounded-2xl bg-gray-800/90 text-white font-bold border border-white/10 active:scale-95 transition-transform"
                    >
                        <X className="w-5 h-5" />
                        Close
                    </button>
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 flex justify-center items-center gap-2 rounded-2xl bg-gradient-to-r from-yellow-500 to-amber-500 text-black font-bold shadow-lg shadow-yellow-500/20 active:scale-95 transition-transform"
                    >
                        <Upload className="w-5 h-5" />
                        Replace
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Hand Status / Gesture Feedback */}
      <div className={`absolute bottom-6 left-1/2 transform -translate-x-1/2 transition-all duration-300 z-30
            ${handRef.current.isPresent && !gameState.activePhotoId ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className={`px-5 py-2 rounded-full border flex items-center gap-3 backdrop-blur-md shadow-lg
                ${handRef.current.isPinching ? 'bg-yellow-500/80 border-yellow-300 text-black' : 'bg-black/60 border-white/20 text-white'}`}>
             <div className={`w-2 h-2 rounded-full ${handRef.current.isPinching ? 'bg-black animate-ping' : 'bg-green-500 animate-pulse'}`}></div>
             <span className="font-bold text-xs tracking-wide uppercase">
                {handRef.current.isPinching ? 'Selecting' : 'Hand Detected'}
             </span>
          </div>
      </div>
    </div>
  );
};

export default UIOverlay;