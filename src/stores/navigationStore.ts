import { initialQuality } from '../config/graphics';
import { create } from 'zustand';
import gsap from 'gsap';
import { modules } from '../config/modules';
import { motion, runtime, sceneMotion, type Quality } from '../config/scene';

interface NavigationState {
  activeIndex: number;
  selectedModule: string;
  targetOrbitalRotation: number;
  currentOrbitalRotation: () => number;
  interaction: 'idle' | 'hover' | 'transition';
  section: 0 | 1;
  moduleView: 0 | 1;
  transitioning: boolean;
  ready: boolean;
  quality: Quality;
  paused: boolean;
  select: (index: number, force?: boolean) => void;
  step: (direction: number) => void;
  setSection: (section: 0 | 1) => void;
  setModuleView: (view: 0 | 1) => void;
  setReady: () => void;
  setQuality: (quality: Quality) => void;
  setPaused: () => void;
  hover: (hovered: boolean) => void;
}

let rotationTween: gsap.core.Tween | undefined;

export const useNavigation = create<NavigationState>((set, get) => ({
  activeIndex: 0,
  selectedModule: modules[0].slug,
  targetOrbitalRotation: 0,
  currentOrbitalRotation: () => sceneMotion.orbit,
  interaction: 'idle',
  section: 0,
  moduleView: 0,
  transitioning: false,
  ready: false,
  quality: initialQuality(),
  paused: false,
  select: (index, force = false) => {
    const state = get();
    if (!force && (!state.ready || state.transitioning)) return;
    const next = ((index % modules.length) + modules.length) % modules.length;
    let diff = next - state.activeIndex;
    if (diff > modules.length / 2) diff -= modules.length;
    if (diff < -modules.length / 2) diff += modules.length;
    const target = state.targetOrbitalRotation - (diff * Math.PI * 2) / modules.length;
    rotationTween?.kill();
    set({
      activeIndex: next,
      selectedModule: modules[next].slug,
      targetOrbitalRotation: target,
      transitioning: true,
      interaction: 'transition',
    });
    rotationTween = gsap.to(sceneMotion, {
      orbit: target,
      duration: runtime.reduced ? 0.01 : motion.transition,
      ease: motion.ease,
      onComplete: () => set({ transitioning: false, interaction: 'idle' }),
    });
  },
  step: (direction) => get().select(get().activeIndex + direction),
  setSection: (section) => {
    set({ section });
    gsap.to(sceneMotion, {
      section,
      duration: runtime.reduced ? 0.01 : motion.transition,
      ease: motion.ease,
      overwrite: 'auto',
    });
  },
  setModuleView: (moduleView) => {
    set({ moduleView });
    gsap.to(sceneMotion, {
      moduleView,
      duration: runtime.reduced ? 0.01 : motion.transition,
      ease: motion.ease,
      overwrite: 'auto',
    });
  },
  setReady: () => set({ ready: true }),
  setQuality: (quality) => set({ quality }),
  setPaused: () => {
    runtime.paused = !get().paused;
    set({ paused: runtime.paused });
  },
  hover: (hovered) => {
    if (!get().transitioning) set({ interaction: hovered ? 'hover' : 'idle' });
  },
}));
