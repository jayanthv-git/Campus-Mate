import { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CanvasTexture, Group, MathUtils, MeshPhysicalMaterial, SRGBColorSpace } from 'three';
import { DimensionalIcon } from './DimensionalIcon';
import { graphics, orbitalTarget } from '../../config/graphics';
import { type CampusModule, modules } from '../../config/modules';
import { pointer, runtime, sceneMotion, qualitySettings } from '../../config/scene';
import { useNavigation } from '../../stores/navigationStore';

const cardGeometry = new RoundedBoxGeometry(1.32, 1.5, 0.32, 5, 0.15);
const sharedGlass = new MeshPhysicalMaterial({
  color: '#536b7c',
  metalness: 0.23,
  roughness: 0.11,
  transparent: true,
  opacity: 0.42,
  clearcoat: 1,
  envMapIntensity: 1.6,
  side: 2,
});

const distantGlass=sharedGlass.clone();distantGlass.opacity=.22;distantGlass.envMapIntensity=.7;
function useFace(module: CampusModule) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    const paint=()=>{
      ctx.clearRect(0,0,512,512);ctx.strokeStyle='#d7e7f680';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(11,11,490,490,51);ctx.stroke();
      ctx.fillStyle='#b9c9d4';ctx.font='18px Manrope,sans-serif';ctx.textAlign='left';ctx.fillText(module.id,39,57);ctx.textAlign='right';ctx.fillText('CM',473,57);
      ctx.textAlign='center';ctx.font='500 26px Manrope,sans-serif';ctx.fillStyle='#edf4ff';
      const words=module.name.split(' ');let line='',lines:string[]=[];for(const word of words){if(ctx.measureText(line+word).width>400){lines.push(line.trim());line='';}line+=word+' ';}lines.push(line.trim());lines.forEach((l,i)=>ctx.fillText(l,256,358+i*34));
      ctx.fillStyle=module.color;ctx.fillRect(234,448,44,2);tex.needsUpdate=true;
    };paint();document.fonts.ready.then(paint);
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
  const depth=useNavigation(s=>Math.cos((index-s.activeIndex)/modules.length*Math.PI*2));
  const velocity=useRef({x:0,y:0,z:0});
  const [pressed,setPressed]=useState(false);

  useFrame((_, delta) => {
    const d=Math.min(delta,.033),pose=orbitalTarget(index,modules.length,sceneMotion.orbit,graphics.time),mv=sceneMotion.moduleView;
    const reveal=MathUtils.smoothstep(sceneMotion.reveal,index*.022,.72+index*.022);
    const target={x:pose.x*(1+mv*.4),y:pose.y+(active?mv*.65:-mv*.5),z:pose.z+(hovered?.28:0)-(pressed?.1:0)+(active?mv*.8:-mv*2.4)};
    for(const key of ['x','y','z'] as const){if(runtime.reduced){group.current.position[key]=target[key];velocity.current[key]=0;}else{velocity.current[key]+=(target[key]-group.current.position[key])*65*d;velocity.current[key]*=Math.exp(-11*d);group.current.position[key]+=velocity.current[key]*d;}}
    const px=runtime.reduced?0:pointer.x,py=runtime.reduced?0:pointer.y;
    group.current.rotation.y=MathUtils.damp(group.current.rotation.y,-pose.side*.38+px*(hovered?.13:.025),5,d);
    group.current.rotation.x=MathUtils.damp(group.current.rotation.x,-.06+Math.sin(graphics.time*.4+index)*.055+py*(hovered?.08:.02),5,d);
    group.current.rotation.z=MathUtils.damp(group.current.rotation.z,-pose.side*.12+Math.sin(graphics.time*.3+index*1.7)*.045,4,d);
    const scale=(active?1.08: .7+pose.front*.13)*(hovered?1.07:1)*(pressed?.97:1)*Math.max(.001,reveal)*(1-mv*(active?-.05:.3));
    group.current.scale.setScalar(MathUtils.damp(group.current.scale.x,scale,8,d));
    group.current.visible = reveal > 0.005;
  });

  return (
    <group
      ref={group}
      onPointerDown={()=>setPressed(true)}
      onPointerUp={()=>setPressed(false)}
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
        setHovered(false);setPressed(false);
        useNavigation.getState().hover(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh geometry={cardGeometry} dispose={null} castShadow receiveShadow>
        {active && quality !== 'low' ? (
          <MeshTransmissionMaterial
            transmission={.97}
            thickness={.48}
            roughness={.075}
            ior={1.46}
            chromaticAberration={quality === 'high' ? 0.012 : 0.004}
            anisotropicBlur={.035}
            distortion={.015}
            distortionScale={0.2}
            temporalDistortion={0}
            samples={qualitySettings[quality].samples}
            resolution={qualitySettings[quality].resolution}
            color="#e5f2ff" attenuationColor="#8eb9cb" attenuationDistance={1.8} envMapIntensity={1.8}
            backside={false}
          />
        ) : (
          <primitive object={depth<-.15?distantGlass:sharedGlass} attach="material" />
        )}
      </mesh>
      <DimensionalIcon module={module}/>
      <mesh position={[0, 0, 0.17]}>
        <planeGeometry args={[1.29, 1.47]} />
        <meshBasicMaterial map={texture} opacity={depth<-.15?.45:1} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}