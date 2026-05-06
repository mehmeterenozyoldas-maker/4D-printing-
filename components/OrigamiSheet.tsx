import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { OrigamiProps } from '../types';

// Constants for the simulation
const SEGMENTS_X = 30; // Increased resolution for smoother curves in Torus mode
const SEGMENTS_Y = 30;
const SHEET_SIZE = 10;
const SEGMENT_WIDTH = SHEET_SIZE / SEGMENTS_X;
const SEGMENT_HEIGHT = SHEET_SIZE / SEGMENTS_Y;

export const OrigamiSheet: React.FC<OrigamiProps> = ({ temperature, pattern }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  // Initialize geometry once
  const { positions, indices, uvs } = useMemo(() => {
    const pos: number[] = [];
    const idx: number[] = [];
    const uv: number[] = [];

    // Create a grid of vertices
    for (let y = 0; y <= SEGMENTS_Y; y++) {
      for (let x = 0; x <= SEGMENTS_X; x++) {
        // Initial flat position centered at 0
        const px = (x * SEGMENT_WIDTH) - (SHEET_SIZE / 2);
        const pz = (y * SEGMENT_HEIGHT) - (SHEET_SIZE / 2);
        
        pos.push(px, 0, pz);
        uv.push(x / SEGMENTS_X, y / SEGMENTS_Y);
      }
    }

    // Generate indices for triangles
    for (let y = 0; y < SEGMENTS_Y; y++) {
      for (let x = 0; x < SEGMENTS_X; x++) {
        const a = x + (SEGMENTS_X + 1) * y;
        const b = x + (SEGMENTS_X + 1) * (y + 1);
        const c = (x + 1) + (SEGMENTS_X + 1) * (y + 1);
        const d = (x + 1) + (SEGMENTS_X + 1) * y;

        // Two triangles per square
        idx.push(a, b, d);
        idx.push(b, c, d);
      }
    }

    return {
      positions: new Float32Array(pos),
      indices: idx,
      uvs: new Float32Array(uv)
    };
  }, []);

  useFrame(() => {
    if (!meshRef.current) return;

    const geometry = meshRef.current.geometry;
    const positionAttribute = geometry.attributes.position;
    
    if (!positionAttribute) return;

    const t = temperature; 

    for (let y = 0; y <= SEGMENTS_Y; y++) {
      for (let x = 0; x <= SEGMENTS_X; x++) {
        const i = x + (SEGMENTS_X + 1) * y;
        
        // Base coordinates (Flat State)
        const xBase = (x * SEGMENT_WIDTH) - (SHEET_SIZE / 2);
        const zBase = (y * SEGMENT_HEIGHT) - (SHEET_SIZE / 2);
        
        let xPos = xBase;
        let yPos = 0;
        let zPos = zBase;

        if (pattern === 'miura') {
            // --- MIURA-ORI PATTERN ---
            const maxAmplitude = 1.5; 
            const currentAmplitude = t * maxAmplitude;
            const contraction = Math.sqrt(Math.max(0, 1 - (currentAmplitude * currentAmplitude) / 4)); 

            const isPeak = (x % 2 + y % 2) % 2 === 0;
            const shear = (x % 2 === 0) ? (SHEET_SIZE * 0.05 * t) : -(SHEET_SIZE * 0.05 * t);

            xPos = xBase * contraction;
            zPos = (zBase * contraction) + shear;
            yPos = isPeak ? currentAmplitude : -currentAmplitude;
        } 
        else if (pattern === 'box') {
            // --- SELF-FOLDING BOX PATTERN ---
            // Define a central square floor. 
            // Everything outside folds up 90 degrees max.
            const boxSize = SHEET_SIZE * 0.4; // The central floor size
            const foldAngle = t * (Math.PI / 2); // 0 to 90 degrees
            
            // Helper to rotate point (val, 0) around pivot (limit, 0) by angle
            const rotateFold = (val: number, limit: number, angle: number) => {
                const dist = Math.abs(val) - limit;
                if (dist <= 0) return { p: val, h: 0 };
                
                const sign = Math.sign(val);
                // The pivot point
                const pivot = limit * sign;
                
                // Rotated local coordinates
                const h = dist * Math.sin(angle);
                const p = pivot + (dist * Math.cos(angle) * sign);
                return { p, h };
            };

            const xLimit = boxSize / 2;
            const zLimit = boxSize / 2;

            // Calculate folds independently
            const xFold = rotateFold(xBase, xLimit, foldAngle);
            const zFold = rotateFold(zBase, zLimit, foldAngle);

            // Combine heights. 
            // For corners (where both fold), we need a strategy. 
            // Simple additive height works for "buckling" corners or a "bag" shape.
            // Or we simulate the corner collapsing inward. 
            // Let's go with a "Tray" look where corners rise up with both influences.
            
            xPos = xFold.p;
            zPos = zFold.p;
            
            // If both fold (corner), the height needs to be handled carefully to not stretch too much.
            // Just taking the max height effectively makes a square bowl.
            yPos = Math.max(xFold.h, zFold.h);

            // Optional: Pinch corners inward to maintain rigid origami look
            if (Math.abs(xBase) > xLimit && Math.abs(zBase) > zLimit) {
                // Determine corner quadrant
                const cx = Math.sign(xBase);
                const cz = Math.sign(zBase);
                // Pull corners in slightly as they rise to simulate material conservation
                const cornerFactor = t * 1.5;
                xPos -= cx * cornerFactor;
                zPos -= cz * cornerFactor;
            }
        } 
        else if (pattern === 'torus') {
            // --- TORUS / CYLINDER WRAP ---
            // Wrap X around a major circle, Z around a minor circle (or just curve).
            // Let's do a pure Torus topology wrap.
            
            // Interpolate from Flat (t=0) to Torus (t=1)
            
            // Map xBase to Major Angle (Theta)
            // Map zBase to Minor Angle (Phi)
            
            // Torus dimensions
            const R = 3; // Major radius
            const r = 1.2; // Minor radius
            
            // When t=0, it's flat. When t=1, it's fully wrapped.
            // We lerp the position vectors for a smooth 4D printing effect.
            
            // Full wrap angles (2PI for full torus, but maybe we just do a partial wrap)
            const u = (x / SEGMENTS_X) * Math.PI * 2;
            const v = (y / SEGMENTS_Y) * Math.PI * 2;
            
            const torusX = (R + r * Math.cos(v)) * Math.cos(u);
            const torusY = r * Math.sin(v);
            const torusZ = (R + r * Math.cos(v)) * Math.sin(u);

            // Rotate torus to be flat-ish relative to ground initially? 
            // Actually, let's just lerp coordinates.
            
            xPos = THREE.MathUtils.lerp(xBase, torusX, t);
            yPos = THREE.MathUtils.lerp(0, torusY, t);
            zPos = THREE.MathUtils.lerp(zBase, torusZ, t);
        }

        positionAttribute.setXYZ(i, xPos, yPos, zPos);
      }
    }

    positionAttribute.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  // Calculate emissive color based on temperature
  const heatColor = useMemo(() => {
    const c1 = new THREE.Color('#00ffff'); // Cool
    const c2 = new THREE.Color('#ff4400'); // Hot
    return c1.lerp(c2, temperature);
  }, [temperature]);

  return (
    <group>
      {/* The Physical Sheet */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={positions}
            count={positions.length / 3}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-uv"
            array={uvs}
            count={uvs.length / 2}
            itemSize={2}
          />
          <bufferAttribute
            attach="index"
            array={new Uint16Array(indices)}
            count={indices.length}
            itemSize={1}
          />
        </bufferGeometry>
        <meshPhysicalMaterial
          color="#ffffff"
          metalness={0.1}
          roughness={0.2}
          transmission={0.6}
          thickness={1.5}
          clearcoat={0.8}
          clearcoatRoughness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* The Glowing Crease Lines */}
      <mesh>
        <bufferGeometry>
           <bufferAttribute
            attach="attributes-position"
            array={positions} // Share buffer for sync
            count={positions.length / 3}
            itemSize={3}
          />
          <bufferAttribute
            attach="index"
            array={new Uint16Array(indices)}
            count={indices.length}
            itemSize={1}
          />
        </bufferGeometry>
        <meshBasicMaterial
          color={heatColor}
          wireframe={true}
          transparent={true}
          opacity={0.1 + (temperature * 0.5)}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
