import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TREE_COLORS, PARTICLE_COUNTS } from '../constants';
import { useGame } from '../context/GameContext';

const ChristmasTree: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const starRef = useRef<THREE.Mesh>(null);
  const { handRef } = useGame();

  // Create geometry data
  const { positions, colors, randoms } = useMemo(() => {
    const pos = [];
    const col = [];
    const rnd = []; // Store random values for individual particle animation

    // 1. Leaves (Cone layers)
    for (let i = 0; i < PARTICLE_COUNTS.LEAVES; i++) {
      const height = 4.5;
      const baseRadius = 2.0;
      
      const y = Math.random() * height; 
      // Non-linear distribution for denser bottom
      const relativeY = y / height;
      const radiusAtY = baseRadius * (1 - relativeY) * (0.8 + Math.random() * 0.4); // Add fluffiness
      
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * radiusAtY; // Uniform distribution in circle
      
      const x = r * Math.cos(angle);
      const z = r * Math.sin(angle);
      const finalY = y - 2;

      pos.push(x, finalY, z);
      
      const color = Math.random() > 0.6 ? TREE_COLORS.LEAF_LIGHT : TREE_COLORS.LEAF_DARK;
      col.push(color.r, color.g, color.b);
      rnd.push(Math.random());
    }

    // 2. Trunk
    for (let i = 0; i < PARTICLE_COUNTS.TRUNK; i++) {
      const height = 1.0;
      const radius = 0.3;
      const y = Math.random() * height - 2.5;
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * radius;
      
      pos.push(r * Math.cos(angle), y, r * Math.sin(angle));
      col.push(TREE_COLORS.TRUNK.r, TREE_COLORS.TRUNK.g, TREE_COLORS.TRUNK.b);
      rnd.push(0); // Static trunk
    }

    // 3. Ornaments
    for (let i = 0; i < PARTICLE_COUNTS.ORNAMENTS; i++) {
      const height = 4.5;
      const baseRadius = 2.0;
      const y = Math.random() * height;
      const relativeY = y / height;
      const radiusAtY = baseRadius * (1 - relativeY) + 0.15;
      
      const angle = Math.random() * Math.PI * 2;
      
      const x = radiusAtY * Math.cos(angle);
      const z = radiusAtY * Math.sin(angle);
      const finalY = y - 2;

      pos.push(x, finalY, z);
      const color = Math.random() > 0.5 ? TREE_COLORS.ORNAMENT_RED : TREE_COLORS.ORNAMENT_GOLD;
      col.push(color.r, color.g, color.b);
      rnd.push(Math.random() + 2); // Higher random value to identify ornaments
    }

    return {
      positions: new Float32Array(pos),
      colors: new Float32Array(col),
      randoms: new Float32Array(rnd)
    };
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.getElapsedTime();
    
    // Rotation logic
    let rotationSpeed = 0.15;
    if (handRef.current.isPresent && !handRef.current.isPinching) {
        rotationSpeed += handRef.current.x * 2.0; 
    }
    pointsRef.current.rotation.y += rotationSpeed * 0.01;
    
    // Twinkle effect: We can't easily change individual colors in a buffer attribute every frame efficiently in JS
    // without a custom shader. However, we can simulate "breathing" by scaling the whole object 
    // or we can update a subset if we really wanted to. 
    // For this implementation, we will pulse the opacity/size slightly via the material for a global effect.
    // A custom shader would be better for per-particle twinkling, but Standard PointsMaterial is limited.
    
    // Make star float
    if (starRef.current) {
       starRef.current.rotation.y = time;
       starRef.current.rotation.z = Math.sin(time) * 0.1;
       starRef.current.position.y = 2.6 + Math.sin(time * 2) * 0.05;
    }
  });

  return (
    <group>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={colors.length / 3}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        {/* Using sizeAttenuation and map for better look */}
        <pointsMaterial
          size={0.06}
          vertexColors
          transparent
          opacity={0.9}
          sizeAttenuation={true}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      
      {/* Top Star */}
      <mesh ref={starRef} position={[0, 2.6, 0]}>
        <dodecahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial 
            color={TREE_COLORS.STAR} 
            emissive={TREE_COLORS.STAR}
            emissiveIntensity={2}
            toneMapped={false}
        />
        <pointLight intensity={3} distance={8} color="#ffffcc" decay={2} />
      </mesh>
      
      {/* Inner Tree Glow */}
      <pointLight position={[0, 0, 0]} intensity={1.5} color="#2e8b57" distance={5} decay={2} />
    </group>
  );
};

export default ChristmasTree;