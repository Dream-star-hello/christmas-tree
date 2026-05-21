import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PARTICLE_COUNTS } from '../constants';
import { useGame } from '../context/GameContext';

const Snow: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const { gameState } = useGame();

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNTS.SNOW * 3);
    const vel = new Float32Array(PARTICLE_COUNTS.SNOW * 3);

    for (let i = 0; i < PARTICLE_COUNTS.SNOW; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;     // x
      pos[i * 3 + 1] = Math.random() * 20 - 5;     // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20; // z

      vel[i * 3] = (Math.random() - 0.5) * 0.02;   // x drift
      vel[i * 3 + 1] = -(Math.random() * 0.05 + 0.02); // fall speed
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.02;   // z drift
    }
    return { positions: pos, velocities: vel };
  }, []);

  useFrame(() => {
    if (!pointsRef.current) return;
    
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const speedMultiplier = gameState.snowSpeed;

    for (let i = 0; i < PARTICLE_COUNTS.SNOW; i++) {
      // Update position based on velocity * speed
      positions[i * 3] += velocities[i * 3] * speedMultiplier;
      positions[i * 3 + 1] += velocities[i * 3 + 1] * speedMultiplier;
      positions[i * 3 + 2] += velocities[i * 3 + 2] * speedMultiplier;

      // Reset if below floor
      if (positions[i * 3 + 1] < -5) {
        positions[i * 3 + 1] = 10;
        positions[i * 3] = (Math.random() - 0.5) * 20;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.1}
        transparent
        opacity={0.8}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};

export default Snow;