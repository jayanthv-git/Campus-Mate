import { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CanvasTexture, Group, MathUtils, MeshPhysicalMaterial, SRGBColorSpace } from 'three';
import { renderToStaticMarkup } from 'react-dom/server';
import { type CampusModule, modules } from '../../config/modules';
import { pointer, runtime, sceneMotion, qualitySettings } from '../../config/scene';
import { useNavigation } from '../../stores/navigationStore';

const cardGeometry = new RoundedBoxGeometry(1.32, 1.5, 0.14, 3, 0.14);
const sharedGlass = new MeshPhysicalMaterial({
  color: '#676183',
  metalness: 0.12,
  roughness: 0.15,
  transparent: true,
  opacity: 0.47,
  clearcoat: 1,
  envMapIntensity: 1.7,
  side: 2,
});

function useFace(module: CampusModule) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    const icon = new Image();
    icon.onload = () => {
      ctx.clearRect(0, 0, 512, 512);
      ctx.strokeStyle = module.color;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(9, 9, 494, 494, 53);
      ctx.stroke();
      ctx.globalAlpha = 0.65;
      ctx.font = '20px Manrope, sans-serif';
      ctx.fillStyle = '#e8e5f2';
      ctx.fillText(module.id, 40, 58);
      ctx.fillText('CM', 426, 58);
      ctx.globalAlpha = 1;
      ctx.drawImage(icon, 178, 133, 156, 156);
      ctx.fillStyle = '#f0ebff';
      ctx.textAlign = 'center';
      ctx.font = '500 24px Manrope, sans-serif';
      const words = module.name.split(' ');
      let line = '';
      const lines: string[] = [];
      for (const word of words) {
        if (ctx.measureText(line + word).width > 390) {
          lines.push(line.trim());
          line = '';
        }
        line += word + ' ';
      }
      lines.push(line.trim());
      lines.forEach((l, i) => ctx.fillText(l, 256, 370 + i * 34));
      ctx.fillStyle = '#b6acc8';
      ctx.font = '13px Manrope, sans-serif';
      ctx.fillText(module.short, 256, 438, 420);
      ctx.fillStyle = module.color;
      ctx.fillRect(231, 455, 50, 2);
      tex.needsUpdate = true;
    };
    icon.src = `data:image/svg+xml,${encodeURIComponent(
      renderToStaticMarkup(<module.icon size={156} color={module.color} strokeWidth={1.25} />),
    )}`;
    return tex;
  }, [module]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

export function GlassCard({
  module,
  index,
  onOpenModule,
}: {
  module: CampusModule;
  index: number;
  onOpenModule: (slug: string) => void;
}) {
  const group = useRef<Group>(null!);
  const [hovered, setHovered] = useState(false);
  const active = useNavigation((s) => s.activeIndex === index);
  const quality = useNavigation((s) => s.quality);
  const texture = useFace(module);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05),
      a = (index / modules.length) * Math.PI * 2 + sceneMotion.orbit;
    const front = Math.cos(a),
      reveal = MathUtils.smoothstep(sceneMotion.reveal, index * 0.025, 0.75 + index * 0.025);
    const t = runtime.reduced || runtime.paused ? 0 : state.clock.elapsedTime;
    const mv = sceneMotion.moduleView;

    // During module view, selected card moves into elevated focus while surrounding cards spread away
    const spreadRadius = active ? 3.1 : 3.1 + mv * 2.1;
    const targetX = Math.sin(a) * spreadRadius + (active ? mv * 1.1 : 0);
    const targetY = 0.4 + front * 0.98 + Math.sin(t * 0.65 + index) * 0.035 + (active ? mv * 0.55 : -mv * 0.35);
    const targetZ = front * 1.3 - 0.65 + (hovered ? 0.2 : 0) + (active ? mv * 0.8 : -mv * 2.4);

    group.current.position.set(
      MathUtils.damp(group.current.position.x, targetX, 7, d),
      MathUtils.damp(group.current.position.y, targetY, 7, d),
      MathUtils.damp(group.current.position.z, targetZ, 7, d),
    );
    group.current.rotation.y = MathUtils.damp(
      group.current.rotation.y,
      -Math.sin(a) * 0.38 + (hovered && !runtime.reduced ? pointer.x * 0.07 : 0),
      6,
      d,
    );
    group.current.rotation.x = MathUtils.damp(
      group.current.rotation.x,
      -0.08 + Math.sin(a) * 0.1 + (hovered && !runtime.reduced ? pointer.y * 0.06 : 0),
      6,
      d,
    );
    group.current.rotation.z = Math.sin(a) * -0.12;

    const target =
      (active ? 1.22 + mv * 0.08 : Math.max(0.42, 0.83 - mv * 0.25)) *
      (hovered ? 1.055 : 1) *
      Math.max(0.001, reveal);
    const scale = MathUtils.damp(group.current.scale.x, target, 7, d);
    group.current.scale.setScalar(scale);
    group.current.visible = reveal > 0.005;
  });

  return (
    <group
      ref={group}
      onClick={(e) => {
        e.stopPropagation();
        const nav = useNavigation.getState();
        if (nav.moduleView === 1) return;
        if (nav.activeIndex === index && nav.section === 1) {
          onOpenModule(module.slug);
          return;
        }
        nav.select(index);
        nav.setSection(1);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (useNavigation.getState().moduleView === 1) return;
        setHovered(true);
        useNavigation.getState().hover(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        useNavigation.getState().hover(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh geometry={cardGeometry} dispose={null} castShadow receiveShadow>
        {active && quality !== 'low' ? (
          <MeshTransmissionMaterial
            transmission={0.94}
            thickness={0.3}
            roughness={0.16}
            ior={1.45}
            chromaticAberration={quality === 'high' ? 0.035 : 0.012}
            anisotropicBlur={0.12}
            distortion={0.08}
            distortionScale={0.2}
            temporalDistortion={0}
            samples={qualitySettings[quality].samples}
            resolution={qualitySettings[quality].resolution}
            color="#a59acb"
            backside={false}
          />
        ) : (
          <primitive object={sharedGlass} attach="material" />
        )}
      </mesh>
      <mesh position={[0, 0, 0.078]}>
        <planeGeometry args={[1.29, 1.47]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
