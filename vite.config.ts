import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], optimizeDeps: { include: ['three/examples/jsm/postprocessing/EffectComposer.js','three/examples/jsm/postprocessing/RenderPass.js','three/examples/jsm/postprocessing/UnrealBloomPass.js','three/examples/jsm/postprocessing/OutputPass.js'] }, build: { rollupOptions: { output: { manualChunks: { 'three-engine': ['three', '@react-three/fiber', '@react-three/drei'] } } } } });
