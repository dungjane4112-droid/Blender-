import { BlenderObject, Keyframe } from './types';

export function createDefaultScene(): BlenderObject[] {
  return [
    {
      id: 'default-cube',
      name: 'Cube',
      type: 'cube',
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: '#bcbcbc',
      roughness: 0.5,
      metalness: 0.1,
      wireframe: false,
      visible: true,
      selectable: true,
      keyframes: [],
      subdivision: false,
      subdivisionLevels: 1,
      arrayCount: 0,
      arrayOffset: [1.5, 0, 0],
      wireframeModifier: false,
      bevel: false,
      bevelWidth: 0.1,
    },
    {
      id: 'default-light',
      name: 'Light',
      type: 'light_point',
      position: [4, 5, 5],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: '#fdfdcd',
      roughness: 0,
      metalness: 0,
      wireframe: false,
      visible: true,
      selectable: true,
      keyframes: [],
      subdivision: false,
      subdivisionLevels: 1,
      arrayCount: 0,
      arrayOffset: [0, 0, 0],
      wireframeModifier: false,
      bevel: false,
      bevelWidth: 0.1,
    },
    {
      id: 'default-camera',
      name: 'Camera',
      type: 'camera',
      position: [6, -6, 4],
      rotation: [35, 0, 45],
      scale: [0.6, 0.6, 0.6],
      color: '#7171d8',
      roughness: 0,
      metalness: 0,
      wireframe: false,
      visible: true,
      selectable: true,
      keyframes: [],
      subdivision: false,
      subdivisionLevels: 1,
      arrayCount: 0,
      arrayOffset: [0, 0, 0],
      wireframeModifier: false,
      bevel: false,
      bevelWidth: 0.1,
    }
  ];
}

// Linear interpolation helper
function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

// Get interpolated transform attributes for a frame
export function getInterpolatedTransform(
  keyframes: Keyframe[],
  currentFrame: number,
  defaults: { position: [number, number, number]; rotation: [number, number, number]; scale: [number, number, number] }
): { position: [number, number, number]; rotation: [number, number, number]; scale: [number, number, number] } {
  if (keyframes.length === 0) {
    return defaults;
  }

  // Sort keyframes by frame number active
  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);

  // If first frame is after currentFrame
  if (currentFrame <= sorted[0].frame) {
    return {
      position: sorted[0].position,
      rotation: sorted[0].rotation,
      scale: sorted[0].scale,
    };
  }

  // If last frame is before currentFrame
  if (currentFrame >= sorted[sorted.length - 1].frame) {
    return {
      position: sorted[sorted.length - 1].position,
      rotation: sorted[sorted.length - 1].rotation,
      scale: sorted[sorted.length - 1].scale,
    };
  }

  // Find between which keyframes we are
  for (let i = 0; i < sorted.length - 1; i++) {
    const kf1 = sorted[i];
    const kf2 = sorted[i + 1];

    if (currentFrame >= kf1.frame && currentFrame <= kf2.frame) {
      const duration = kf2.frame - kf1.frame;
      const progress = duration === 0 ? 0 : (currentFrame - kf1.frame) / duration;

      return {
        position: [
          lerp(kf1.position[0], kf2.position[0], progress),
          lerp(kf1.position[1], kf2.position[1], progress),
          lerp(kf1.position[2], kf2.position[2], progress),
        ],
        rotation: [
          lerp(kf1.rotation[0], kf2.rotation[0], progress),
          lerp(kf1.rotation[1], kf2.rotation[1], progress),
          lerp(kf1.rotation[2], kf2.rotation[2], progress),
        ],
        scale: [
          lerp(kf1.scale[0], kf2.scale[0], progress),
          lerp(kf1.scale[1], kf2.scale[1], progress),
          lerp(kf1.scale[2], kf2.scale[2], progress),
        ],
      };
    }
  }

  return defaults;
}
