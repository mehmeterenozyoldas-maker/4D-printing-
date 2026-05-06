import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, ContactShadows } from '@react-three/drei';
import { OrigamiSheet } from './OrigamiSheet';
import { OrigamiProps } from '../types';

export const Scene: React.FC<OrigamiProps> = ({ temperature, pattern }) => {
  return (
    <Canvas
      shadows
      dpr={[1, 2]} 
      gl={{ antialias: true, alpha: true }}
      className="w-full h-full bg-[#111]"
    >
      <PerspectiveCamera makeDefault position={[12, 10, 12]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        minPolarAngle={0} 
        maxPolarAngle={Math.PI / 2} 
        autoRotate={false}
        dampingFactor={0.05}
      />

      <ambientLight intensity={0.2} />
      
      <spotLight
        position={[10, 20, 10]}
        angle={0.3}
        penumbra={1}
        intensity={2}
        castShadow
        shadow-mapSize={2048}
      />
      
      <pointLight position={[-10, 5, -10]} intensity={0.5} color="#ccdbff" />

      <pointLight 
        position={[0, -2, 0]} 
        intensity={temperature * 5} 
        distance={15} 
        color="#ff4400" 
      />

      <Environment preset="city" blur={0.8} />

      <group position={[0, 0, 0]}>
        <OrigamiSheet temperature={temperature} pattern={pattern} />
      </group>

      <ContactShadows 
        resolution={1024} 
        scale={20} 
        blur={2} 
        opacity={0.5} 
        far={10} 
        color="#000000" 
      />
      
      <gridHelper args={[30, 30, 0x333333, 0x1a1a1a]} position={[0, -1.5, 0]} />
    </Canvas>
  );
};
