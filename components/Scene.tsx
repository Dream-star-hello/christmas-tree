import React, { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import ChristmasTree from './ChristmasTree';
import PhotoWall from './PhotoWall';
import Snow from './Snow';
import * as THREE from 'three';

// Helper component to handle responsive camera logic
const ResponsiveCamera = () => {
    const { camera, size } = useThree();

    useEffect(() => {
        // Adjust camera distance based on screen aspect ratio
        // If width < height (portrait mobile), move camera back
        const aspect = size.width / size.height;
        let targetZ = 8;
        
        if (aspect < 0.6) { // Tall phone
            targetZ = 13;
        } else if (aspect < 1.0) { // Square-ish or tablet
            targetZ = 10;
        } else {
            targetZ = 8;
        }
        
        camera.position.set(0, 0, targetZ);
        camera.updateProjectionMatrix();
    }, [size, camera]);

    return null;
}

const Scene: React.FC = () => {
  return (
    <div className="absolute inset-0 z-0">
      {/* Explicitly set DPR to handle mobile screens correctly */}
      <Canvas 
        dpr={[1, 2]} 
        gl={{ antialias: false, toneMapping: THREE.ReinhardToneMapping, toneMappingExposure: 1.5 }}
      >
        <PerspectiveCamera makeDefault fov={60} />
        <ResponsiveCamera />
        
        <OrbitControls 
            enablePan={false} 
            enableZoom={true} 
            enableRotate={true}
            minDistance={4}
            maxDistance={20}
            maxPolarAngle={Math.PI / 2 - 0.1} 
            minPolarAngle={Math.PI / 6}
            target={[0, 1.5, 0]} // Look at the middle of the tree
            enableDamping={true}
            dampingFactor={0.05}
        />
        
        <color attach="background" args={['#050b14']} />
        
        {/* Environment */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        {/* Lights */}
        <ambientLight intensity={0.5} color="#4444ff" />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#ffaa00" />
        <pointLight position={[-10, 5, -10]} intensity={1} color="#00aaff" />

        {/* Objects */}
        <ChristmasTree />
        <PhotoWall />
        <Snow />

        {/* Post Processing - Subtle Glow */}
        <EffectComposer disableNormalPass>
          <Bloom luminanceThreshold={0.8} mipmapBlur intensity={1.2} radius={0.5} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default Scene;