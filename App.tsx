import React, { useState } from 'react';
import { Scene } from './components/Scene';
import { FoldPattern } from './types';

const App: React.FC = () => {
  const [temperature, setTemperature] = useState<number>(0);
  const [pattern, setPattern] = useState<FoldPattern>('miura');

  const patterns: { id: FoldPattern; label: string }[] = [
    { id: 'miura', label: 'Miura-ori' },
    { id: 'box', label: 'Self-Folding Box' },
    { id: 'torus', label: 'Torus Wrap' },
  ];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-neutral-900 text-white font-sans">
      
      {/* 3D Viewport */}
      <div className="absolute inset-0 z-0">
        <Scene temperature={temperature} pattern={pattern} />
      </div>

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-8 pointer-events-none flex justify-between items-start z-10">
        <div>
          <h1 className="text-3xl font-light tracking-tighter text-white drop-shadow-md">
            4D PRINTED ORIGAMI
          </h1>
          <p className="text-neutral-400 text-sm mt-1 tracking-wide">
            STIMULI-RESPONSIVE POLYMER SIMULATION
          </p>
        </div>
        
        <div className="text-right flex flex-col items-end gap-2">
          <div className="inline-block px-3 py-1 border border-neutral-700 rounded-full bg-neutral-900/50 backdrop-blur-md">
            <span className="text-xs font-mono text-cyan-400">PLA-CC-404</span>
          </div>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 w-full max-w-md pointer-events-auto z-20 flex flex-col gap-4">
        
        {/* Pattern Selection */}
        <div className="flex justify-center gap-2 bg-neutral-900/80 backdrop-blur-lg border border-neutral-800 rounded-full p-1 shadow-lg">
          {patterns.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                  setPattern(p.id);
                  setTemperature(0); // Reset temp on switch for better UX
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider transition-all duration-300 ${
                pattern === p.id
                  ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              {p.label.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Temperature Control */}
        <div className="bg-neutral-900/80 backdrop-blur-lg border border-neutral-800 rounded-2xl p-6 shadow-2xl">
          <div className="flex justify-between items-end mb-4">
             <label htmlFor="temp-slider" className="text-sm font-medium text-neutral-300 uppercase tracking-widest">
              Thermal Actuation
            </label>
            <span className="font-mono text-xl text-cyan-400">
              {(temperature * 100).toFixed(0)}°C
            </span>
          </div>
          
          <input
            id="temp-slider"
            type="range"
            min="0"
            max="1"
            step="0.001"
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer focus:outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-glow transition-all"
          />
          
          <div className="mt-4 flex justify-between text-xs text-neutral-500 font-mono">
            <span>FLAT STATE</span>
            <span>TRANSFORMED</span>
          </div>
        </div>
      </div>

      {/* Instructions / Footer */}
      <div className="absolute bottom-4 right-8 z-10 pointer-events-none">
        <p className="text-[10px] text-neutral-600 uppercase tracking-widest">
          WebGL Visualization • Three.js • R3F
        </p>
      </div>

      {/* Global Styles for Custom Slider Thumb Glow */}
      <style>{`
        input[type=range]::-webkit-slider-thumb {
          box-shadow: 0 0 15px rgba(255, 255, 255, 0.5);
        }
        input[type=range]:active::-webkit-slider-thumb {
          background: #06b6d4;
          box-shadow: 0 0 20px rgba(6, 182, 212, 0.8);
        }
      `}</style>
    </div>
  );
};

export default App;
