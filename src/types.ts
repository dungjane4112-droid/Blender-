export type ObjectType = 'cube' | 'sphere' | 'cylinder' | 'torus' | 'plane' | 'light_point' | 'light_sun' | 'camera';

export interface Keyframe {
  frame: number;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}

export interface RenderSettings {
  shadows: boolean;
  ambientOcclusion: boolean;
  bloom: boolean;
  ambientIntensity: number;
  backgroundType: 'viewport' | 'color' | 'sky';
  backgroundColor: string;
  renderEngine: 'eevee' | 'cycles' | 'workbench';
  renderSamples: number;
  resolutionX: number;
  resolutionY: number;
}

export interface BlenderObject {
  id: string;
  name: string;
  type: ObjectType;
  position: [number, number, number];
  rotation: [number, number, number]; // in degrees
  scale: [number, number, number];
  color: string;
  roughness: number;
  metalness: number;
  wireframe: boolean;
  visible: boolean;
  selectable: boolean;
  keyframes: Keyframe[];
  // Modifiers
  subdivision: boolean;
  subdivisionLevels: number;
  arrayCount: number;
  arrayOffset: [number, number, number];
  wireframeModifier: boolean;
  bevel: boolean;
  bevelWidth: number;
}

export type SceneTab = 'layout' | 'modeling' | 'sculpting' | 'shading' | 'animation' | 'rendering';
export type ToolType = 'select' | 'cursor' | 'move' | 'rotate' | 'scale' | 'add' | 'sculpt_draw' | 'sculpt_smooth' | 'sculpt_grab' | 'sculpt_clay';
export type PropertiesTab = 'tool' | 'render' | 'world' | 'object' | 'modifier' | 'material' | 'physics';
export type ShadingMode = 'wireframe' | 'solid' | 'material' | 'rendered';

