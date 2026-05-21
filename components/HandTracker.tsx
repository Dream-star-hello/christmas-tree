import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { useGame } from '../context/GameContext';
import { GestureType } from '../types';
import { AlertTriangle } from 'lucide-react';

const HandTracker: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { handRef, triggerGreeting, setGameState } = useGame();
  const [useMouseFallback, setUseMouseFallback] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const requestRef = useRef<number>();
  const lastVideoTimeRef = useRef<number>(-1);
  const waveHistoryRef = useRef<number[]>([]);
  
  // Initialize Camera or Fallback
  useEffect(() => {
    const startCamera = async () => {
      try {
        // Check for secure context (HTTPS or localhost)
        const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        if (window.location.protocol !== 'https:' && !isLocal) {
            throw new Error("HTTPS required for Camera (or use localhost)");
        }

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
           throw new Error("Camera API not supported in this browser");
        }

        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: "user" 
            } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener('loadeddata', () => {
            setupMediaPipe(); 
          });
        }
      } catch (err: any) {
        console.warn("Camera access failed:", err);
        setCameraError(err.message || "Camera unavailable");
        setUseMouseFallback(true);
        setGameState(prev => ({ ...prev, isLoaded: true }));
      }
    };

    const setupMediaPipe = async () => {
        try {
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
            );
            const handLandmarker = await HandLandmarker.createFromOptions(vision, {
                baseOptions: {
                modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
                delegate: "GPU"
                },
                runningMode: "VIDEO",
                numHands: 1
            });
            
            setGameState(prev => ({ ...prev, isLoaded: true }));
            startPrediction(handLandmarker);
        } catch (e) {
            console.error("MediaPipe setup failed", e);
            // If AI model fails to load (e.g. no internet for CDN), show error
            setCameraError("AI Model Failed (Check Internet)");
            setUseMouseFallback(true);
            setGameState(prev => ({ ...prev, isLoaded: true }));
        }
    };

    startCamera();
  }, [setGameState]);

  const startPrediction = (handLandmarker: HandLandmarker) => {
     const predict = () => {
      if (!handLandmarker || !videoRef.current) return;

      if (videoRef.current.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = videoRef.current.currentTime;
        
        const results = handLandmarker.detectForVideo(videoRef.current, performance.now());
        
        if (results.landmarks && results.landmarks.length > 0) {
          const landmarks = results.landmarks[0];
          
          const thumbTip = landmarks[4];
          const indexTip = landmarks[8];
          const wrist = landmarks[0];

          const avgX = (thumbTip.x + indexTip.x) / 2;
          const avgY = (thumbTip.y + indexTip.y) / 2;
          
          const normX = (1 - avgX) * 2 - 1;
          const normY = -(avgY * 2 - 1); 

          const distance = Math.sqrt(
            Math.pow(thumbTip.x - indexTip.x, 2) + 
            Math.pow(thumbTip.y - indexTip.y, 2)
          );
          const isPinching = distance < 0.05;

          waveHistoryRef.current.push(wrist.x);
          if (waveHistoryRef.current.length > 30) waveHistoryRef.current.shift();
          
          let isWaving = false;
          if (waveHistoryRef.current.length >= 20) {
             let changes = 0;
             let direction = 0; 
             for(let i=1; i<waveHistoryRef.current.length; i++) {
                const diff = waveHistoryRef.current[i] - waveHistoryRef.current[i-1];
                if (Math.abs(diff) > 0.01) {
                  const newDir = diff > 0 ? 1 : -1;
                  if (newDir !== direction) {
                    changes++;
                    direction = newDir;
                  }
                }
             }
             if (changes > 3) isWaving = true;
          }

          handRef.current = {
            x: normX,
            y: normY,
            isPinching,
            isPresent: true,
            gesture: isWaving ? GestureType.WAVE : isPinching ? GestureType.PINCH : GestureType.MOVE,
            pinchDistance: distance
          };

          if (isWaving) {
            triggerGreeting();
          }

        } else {
          handRef.current.isPresent = false;
          handRef.current.gesture = GestureType.NONE;
          handRef.current.isPinching = false;
        }
      }

      requestRef.current = requestAnimationFrame(predict);
    };
    predict();
  };

  useEffect(() => {
      return () => {
          if (requestRef.current) cancelAnimationFrame(requestRef.current);
      };
  }, []);

  // Mouse/Touch Fallback Logic
  useEffect(() => {
    if (!useMouseFallback) return;

    const updateHand = (x: number, y: number, isDown: boolean) => {
        // Map x,y to -1..1
        const normX = (x / window.innerWidth) * 2 - 1;
        const normY = -((y / window.innerHeight) * 2 - 1);

        handRef.current = {
            x: normX,
            y: normY,
            isPinching: isDown,
            isPresent: true,
            gesture: isDown ? GestureType.PINCH : GestureType.MOVE,
            pinchDistance: isDown ? 0 : 0.1
        };
    };

    const handleMove = (e: MouseEvent) => updateHand(e.clientX, e.clientY, e.buttons > 0);
    const handleDown = (e: MouseEvent) => updateHand(e.clientX, e.clientY, true);
    const handleUp = (e: MouseEvent) => updateHand(e.clientX, e.clientY, false);
    const handleLeave = () => { handRef.current.isPresent = false; };
    
    const handleTouch = (e: TouchEvent) => {
        if(e.touches.length > 0) {
             updateHand(e.touches[0].clientX, e.touches[0].clientY, true);
        } else {
             handRef.current.isPinching = false;
             handRef.current.isPresent = false;
        }
    }

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('mouseout', handleLeave);
    window.addEventListener('touchmove', handleTouch, { passive: false });
    window.addEventListener('touchstart', handleTouch, { passive: false });
    window.addEventListener('touchend', handleTouch);

    return () => {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mousedown', handleDown);
        window.removeEventListener('mouseup', handleUp);
        window.removeEventListener('mouseout', handleLeave);
        window.removeEventListener('touchmove', handleTouch);
        window.removeEventListener('touchstart', handleTouch);
        window.removeEventListener('touchend', handleTouch);
    };
  }, [useMouseFallback, handRef]);

  return (
    <>
        {/* Error Banner */}
        {cameraError && (
            <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[60] bg-red-500/90 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 max-w-[90vw] animate-in fade-in slide-in-from-top-4">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <span className="text-xs font-semibold">{cameraError}</span>
            </div>
        )}

        {/* Fallback Mode Indicator */}
        {useMouseFallback && (
            <div className="fixed bottom-4 right-4 z-50 px-4 py-2 rounded-full bg-black/60 text-white text-xs border border-white/20 backdrop-blur-md">
                Pointer Mode Active
            </div>
        )}

        {/* Camera Preview */}
        {!useMouseFallback && (
            <div className="fixed bottom-4 right-4 z-50 w-32 h-24 rounded-lg overflow-hidden border-2 border-white/20 bg-black/50 shadow-lg">
                <video
                    ref={videoRef}
                    className="w-full h-full object-cover transform scale-x-[-1]"
                    autoPlay
                    playsInline
                    muted
                />
                <div className="absolute top-1 left-2 text-[10px] text-white font-mono">Camera Feed</div>
            </div>
        )}
    </>
  );
};

export default HandTracker;