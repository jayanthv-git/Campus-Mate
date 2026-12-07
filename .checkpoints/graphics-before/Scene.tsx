import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, AdaptiveDpr } from '@react-three/drei';
import { Color, Group, MathUtils, PointLight, PerspectiveCamera, AdditiveBlending, ShaderMaterial } from 'three';
import { GlassCard } from './GlassCard';
import { HandModel } from './HandModel';
import { modules } from '../../config/modules';
import { pointer, qualitySettings, runtime, sceneMotion } from '../../config/scene';
import { useNavigation } from '../../stores/navigationStore';
import { playIntro } from '../../animations/intro';

const CinematicEffects = lazy(() => import('./CinematicEffects'));
const glowVertex = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const glowFragment = `varying vec2 vUv;uniform vec3 tint;void main(){float d=length(vUv-.5)*2.;float a=pow(max(0.,1.-d),4.);gl_FragColor=vec4(tint,a*.45);}`;

function World({ onOpenModule }: { onOpenModule: (slug: string) => void }) {
  const root = useRef<Group>(null!);
  const light = useRef<PointLight>(null!);
  const glow = useRef<ShaderMaterial>(null!);
  const { camera, size, invalidate, setDpr } = useThree();
  const quality = useNavigation((s) => s.quality);
  const color = useRef(new Color(modules[0].color));
  let frames = 0,
    elapsed = 0;

  useEffect(() => playIntro(), []);
  useEffect(() => {
    setDpr(Math.min(devicePixelRatio, qualitySettings[quality].dpr));
  }, [quality, setDpr]);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (runtime.reduced || runtime.paused) invalidate();
    }, 80);
    return () => clearInterval(id);
  }, [invalidate]);

  useFrame((_state, delta) => {
    const d = Math.min(delta, 0.05),
      mobile = size.width <= 900,
      staticMotion = runtime.reduced || runtime.paused;
    const px = staticMotion ? 0 : pointer.x,
      py = staticMotion ? 0 : pointer.y;
    const mv = sceneMotion.moduleView;

    camera.position.z = MathUtils.damp(
      camera.position.z,
      12 - sceneMotion.section * 0.35 + mv * 1.65,
      3,
      d,
    );
    camera.position.x = MathUtils.damp(camera.position.x, px * 0.22, 3, d);
    camera.position.y = MathUtils.damp(camera.position.y, py * 0.14 + mv * 0.25, 3, d);
    const cam = camera as PerspectiveCamera;
    const fov = mobile ? 49 : 37;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const baseRootX = mobile ? 0 : size.width < 1100 ? 1.8 : 2.1;
    root.current.position.x = MathUtils.damp(root.current.position.x, baseRootX + mv * (mobile ? 0 : 1.45), 5, d);
    root.current.position.y = (mobile ? -0.65 - sceneMotion.section * 0.9 : 0) + mv * 0.35;
    root.current.scale.setScalar(mobile ? 0.77 : size.width < 1100 ? 0.85 : 1);
    root.current.rotation.y = MathUtils.damp(root.current.rotation.y, px * 0.035, 3, d);
    camera.lookAt(0, 0, 0);

    color.current.set(modules[useNavigation.getState().activeIndex].color);
    light.current.color.lerp(color.current, 1 - Math.exp(-3 * d));
    light.current.position.set(2.5 + px, 2 + py, 3);
    light.current.intensity = (14 + sceneMotion.section * 4) * sceneMotion.light * (1 - mv * 0.45);
    glow.current.uniforms.tint.value.copy(light.current.color);

    frames++;
    elapsed += delta;
    if (elapsed > 3) {
      runtime.fps = Math.round(frames / elapsed);
      document.querySelector('.scene')?.setAttribute('data-measured-fps', String(runtime.fps));
      if (runtime.fps < 35 && quality !== 'low') setDpr(1);
      frames = 0;
      elapsed = 0;
    }
  });

  return (
    <>
      <fog attach="fog" args={['#080911', 13, 28]} />
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[-3, 5, 6]}
        intensity={2.8}
        color="#d5d4ff"
        castShadow={quality === 'high'}
        shadow-mapSize={[512, 512]}
      />
      <pointLight ref={light} position={[2, 2, 3]} intensity={14} distance={12} />
      <pointLight position={[5, -2, 1]} color="#669eff" intensity={16} distance={9} />
      <Environment resolution={quality === 'high' ? 256 : 128} frames={1}>
        <Lightformer intensity={3} color="#b0a4f6" position={[-4, 3, 2]} scale={[4, 5, 1]} />
        <Lightformer intensity={4} color="#c0ddff" position={[5, 1, 2]} scale={[2, 6, 1]} />
        <Lightformer intensity={2} position={[0, 5, -2]} scale={[5, 2, 1]} rotation={[Math.PI / 2, 0, 0]} />
      </Environment>
      <group ref={root}>
        <mesh position={[0, 0, -3]} scale={[10, 9, 1]}>
          <planeGeometry />
          <shaderMaterial
            ref={glow}
            vertexShader={glowVertex}
            fragmentShader={glowFragment}
            uniforms={{ tint: { value: new Color('#7857ff') } }}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
        <HandModel />
        <group>
          {modules.map((module, index) => (
            <GlassCard key={module.id} module={module} index={index} onOpenModule={onOpenModule} />
          ))}
        </group>
      </group>
      <AdaptiveDpr pixelated />
      {quality === 'high' && (
        <Suspense fallback={null}>
          <CinematicEffects />
        </Suspense>
      )}
    </>
  );
}

export default function Scene({
  onFailure,
  onOpenModule,
}: {
  onFailure: () => void;
  onOpenModule: (slug: string) => void;
}) {
  const quality = useNavigation((s) => s.quality);
  const moduleView = useNavigation((s) => s.moduleView);
  const [visible, setVisible] = useState(!document.hidden);
  useEffect(() => {
    const change = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);

  return (
    <div className={`scene ${moduleView === 1 ? 'is-module-view' : ''}`} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 12], fov: 37, near: 0.1, far: 40 }}
        dpr={[1, qualitySettings[quality].dpr]}
        shadows={quality === 'high'}
        frameloop={visible ? 'always' : 'never'}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', onFailure, { once: true });
        }}
        fallback={null}
      >
        <Suspense fallback={null}>
          <World onOpenModule={onOpenModule} />
        </Suspense>
      </Canvas>
    </div>
  );
}
