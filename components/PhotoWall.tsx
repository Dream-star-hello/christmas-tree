import React, { useRef, useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Image, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useGame } from '../context/GameContext';

const PhotoFrame: React.FC<{ 
    position: THREE.Vector3, 
    rotation: THREE.Euler, 
    url: string, 
    id: string,
    caption?: string,
    ratio: number,
    isHovered: boolean,
    isSelected: boolean,
    onSelect: () => void
}> = ({ position, rotation, url, id, caption, ratio, isHovered, isSelected, onSelect }) => {
    
  const scale = isSelected ? 1.5 : isHovered ? 1.15 : 1;
  const meshRef = useRef<THREE.Group>(null);
  
  // Calculate Frame Dimensions based on aspect ratio
  // Base height = 1.2
  const imageHeight = 1.2;
  const imageWidth = imageHeight * ratio;
  
  const framePadding = 0.1;
  const frameWidth = imageWidth + framePadding;
  const frameHeight = imageHeight + framePadding + 0.3; // Extra space at bottom for text
  
  useFrame((state, delta) => {
    if (meshRef.current) {
        meshRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), delta * 8);
        
        if (isSelected) {
            // Smoothly look at camera
            const targetQuaternion = new THREE.Quaternion();
            const lookAtPos = state.camera.position.clone();
            meshRef.current.lookAt(lookAtPos);
        } else {
            // Return to spiral rotation
            const q = new THREE.Quaternion().setFromEuler(rotation);
            meshRef.current.quaternion.slerp(q, delta * 2);
        }
    }
  });

  return (
    <group 
        ref={meshRef} 
        position={position} 
        rotation={rotation}
        onClick={(e) => {
            e.stopPropagation();
            onSelect();
        }}
    >
      {/* Gold Frame Border */}
      <mesh position={[0, -0.1, -0.01]}>
        <boxGeometry args={[frameWidth, frameHeight, 0.05]} />
        <meshStandardMaterial color="#cca348" metalness={0.9} roughness={0.2} />
      </mesh>
      
      {/* Photo Front */}
      {/* Drei Image is a plane. We position it slightly up to leave room for text at bottom */}
      <Image 
        url={url} 
        position={[0, 0.05, 0.02]} 
        scale={[imageWidth, imageHeight, 1]} 
        transparent 
        opacity={isSelected ? 1 : 0.9} 
        side={THREE.FrontSide} 
      />

      {/* Photo Back (Mirrored) */}
      {/* scale x = -1 mirrors the texture horizontally */}
      <Image 
        url={url} 
        position={[0, 0.05, -0.036]} 
        rotation={[0, Math.PI, 0]}
        scale={[-imageWidth, imageHeight, 1]} 
        transparent 
        opacity={0.5} 
        side={THREE.FrontSide} 
        color="#888" // Dim the back slightly
      />

      {/* Back Plate (to block light slightly) */}
      <mesh position={[0, -0.1, -0.035]} rotation={[0, Math.PI, 0]}>
         <planeGeometry args={[frameWidth - 0.01, frameHeight - 0.01]} />
         <meshBasicMaterial color="#000" />
      </mesh>
      
      {/* Caption Text */}
      <Text
        position={[0, -frameHeight/2 + 0.2, 0.03]}
        fontSize={0.1}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        maxWidth={frameWidth - 0.1}
        outlineWidth={0.005}
        outlineColor="#000000"
      >
        {caption || (isSelected ? "Type a wish..." : "")}
      </Text>
    </group>
  );
};

const PhotoWall: React.FC = () => {
  const { handRef, setGameState, gameState } = useGame();
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const wasPinching = useRef(false);

  // Generate spiral positions
  const photoData = useMemo(() => {
    return gameState.photos.map((photo, index) => {
      const t = index / gameState.photos.length;
      // Start higher up and spiral down? Or bottom up.
      // Let's do bottom up.
      const angle = t * Math.PI * 3.5; // 1.75 rotations
      const radius = 3.2 + t * 0.5; // Cylindrical spiral
      const y = (t * 5) - 2.5; 
      
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      const pos = new THREE.Vector3(x, y, z);
      // Face the center axis, but keep upright
      const rot = new THREE.Euler(0, -angle + Math.PI / 2, 0); 
      
      return { ...photo, pos, rot };
    });
  }, [gameState.photos]);

  useFrame((state) => {
    if (!groupRef.current) return;
    
    // Auto rotate
    if (!handRef.current.isPresent && !gameState.activePhotoId) {
        groupRef.current.rotation.y += 0.0015;
    }

    // Interaction Logic
    if (handRef.current.isPresent) {
       const handX = handRef.current.x; 
       const handY = handRef.current.y; 

       const raycaster = new THREE.Raycaster();
       raycaster.setFromCamera({ x: handX, y: handY }, camera);
       
       // Improved "Soft" selection for mobile/hand tracking
       // Instead of strict raycasting against mesh, we project the photo positions
       // to screen space and check distance to hand cursor.
       let minDist = 0.25; // Interaction radius (larger for better UX)
       let closestId = null;

       photoData.forEach(p => {
           const worldPos = p.pos.clone().applyMatrix4(groupRef.current!.matrixWorld);
           const screenPos = worldPos.clone().project(camera);
           
           // Simple 2D distance check on screen
           const dist = Math.sqrt(Math.pow(screenPos.x - handX, 2) + Math.pow(screenPos.y - handY, 2));
           
           // Also check if behind camera
           if (screenPos.z < 1 && dist < minDist) {
               minDist = dist;
               closestId = p.id;
           }
       });

       setHoveredId(closestId);
       
       const isPinching = handRef.current.isPinching;

       if (isPinching && !wasPinching.current) {
           if (closestId) {
                setGameState(prev => ({ ...prev, activePhotoId: closestId, snowSpeed: 0.1 }));
           } else {
                // Clicking empty space deselects
                setGameState(prev => ({ ...prev, activePhotoId: null, snowSpeed: 1.0 }));
           }
       }
       
       wasPinching.current = isPinching;
    } else {
        setHoveredId(null);
        wasPinching.current = false;
    }
  });

  return (
    <group ref={groupRef}>
      {photoData.map((data) => (
        <PhotoFrame 
            key={data.id}
            id={data.id}
            url={data.url}
            caption={data.caption}
            ratio={data.ratio}
            position={data.pos}
            rotation={data.rot}
            isHovered={hoveredId === data.id}
            isSelected={gameState.activePhotoId === data.id}
            onSelect={() => setGameState(prev => ({ ...prev, activePhotoId: data.id, snowSpeed: 0.1 }))}
        />
      ))}
    </group>
  );
};

export default PhotoWall;