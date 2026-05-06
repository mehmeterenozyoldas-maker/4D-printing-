export type FoldPattern = 'miura' | 'box' | 'torus';

export interface OrigamiProps {
  temperature: number; // 0 to 1 range representing heat stimuli
  pattern: FoldPattern;
}

export interface Vertex {
  x: number;
  y: number;
  z: number;
}