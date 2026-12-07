export type Quality = 'high' | 'balanced' | 'low';
export const qualitySettings = {
  high: { dpr: 1.8, samples: 6, resolution: 512, shadows: true },
  balanced: { dpr: 1.35, samples: 3, resolution: 256, shadows: false },
  low: { dpr: 1, samples: 0, resolution: 128, shadows: false },
};
export const handConfig = {
  path: '/models/hand-right.glb',
  scale: 19,
  rotation: [0, -Math.PI / 2, Math.PI] as [number, number, number],
  curl: { middle: 1.15, ring: 1.35, pinky: 1.45 },
  wristResponse: 0.085,
};
export const motion = {
  transition: 0.95,
  intro: 2.2,
  ease: 'power3.inOut',
  damping: 5.2,
};
export const sceneMotion = {
  orbit: 0,
  reveal: 0,
  hand: 0,
  light: 0,
  section: 0,
  moduleView: 0,
};
export const pointer = { x: 0, y: 0 };
export const runtime = {
  reduced: typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  paused: false,
  fps: 0,
};
