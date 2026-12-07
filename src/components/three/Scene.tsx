import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { Color, Group, MathUtils, PointLight, PerspectiveCamera, ACESFilmicToneMapping, SRGBColorSpace } from 'three';
import gsap from 'gsap';
import { GlassCard } from './GlassCard';
import { HandModel } from './HandModel';
import { Atmosphere } from './Atmosphere';
import { Ribbons } from './Ribbons';
import { OrbitalTrails, ModuleEffects, FingertipLink } from './ModuleEffects';
import { modules } from '../../config/modules';
import { pointer, qualitySettings, runtime, sceneMotion } from '../../config/scene';
import { graphics } from '../../config/graphics';
import { useNavigation } from '../../stores/navigationStore';
import { playIntro } from '../../animations/intro';
const CinematicEffects=lazy(()=>import('./CinematicEffects'));
function World({onOpenModule}:{onOpenModule:(slug:string)=>void}){
 const root=useRef<Group>(null!),light=useRef<PointLight>(null!);const {camera,size,setDpr}=useThree();
 const quality=useNavigation(s=>s.quality),moduleView=useNavigation(s=>s.moduleView);const color=useRef(new Color());const frameCount=useRef({n:0,time:0});
 useEffect(()=>playIntro(),[]);
 useEffect(()=>{setDpr(Math.min(devicePixelRatio,qualitySettings[quality].dpr));},[quality,setDpr]);
 useEffect(()=>{const unsubscribe=useNavigation.subscribe((s,p)=>{if(s.activeIndex!==p.activeIndex){graphics.pulse=1;gsap.to(graphics,{pulse:0,duration:runtime.reduced?.01:1.2,ease:'power2.out',overwrite:true});}});return()=>{unsubscribe();gsap.killTweensOf(graphics);};},[]);
 useFrame((_,delta)=>{
 const d=Math.min(delta,.05),mobile=size.width<700,mv=sceneMotion.moduleView,still=runtime.reduced||runtime.paused;
 if(!still)graphics.time+=d;const px=still?0:pointer.x,py=still?0:pointer.y;
 camera.position.z=MathUtils.damp(camera.position.z,14+mv*1.5,3,d);camera.position.x=MathUtils.damp(camera.position.x,px*.18,3,d);camera.position.y=MathUtils.damp(camera.position.y,py*.1,3,d);camera.lookAt(0,0,0);
 const cam=camera as PerspectiveCamera;const fov=mobile?48:38;if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix();}
 root.current.position.set(mv*(mobile?0:3.4),mobile?-.7:-.7,0);
 root.current.scale.setScalar(mobile?.64:size.width/size.height<1.35?.88:1);
 root.current.rotation.y=MathUtils.damp(root.current.rotation.y,px*.025,3,d);
 color.current.set(modules[useNavigation.getState().activeIndex].color);light.current.color.lerp(color.current,1-Math.exp(-2*d));light.current.position.set(-2+px,1+py,3);light.current.intensity=(3+graphics.pulse*4)*sceneMotion.light*(1-mv*.7);
 const stats=frameCount.current;stats.n++;stats.time+=delta;if(stats.time>3){runtime.fps=Math.round(stats.n/stats.time);document.querySelector('.scene')?.setAttribute('data-measured-fps',String(runtime.fps));if(runtime.fps<34&&quality!=='low')setDpr(1);stats.n=0;stats.time=0;}
 });
 return <><fog attach="fog" args={['#05060c',16,32]}/><ambientLight intensity={.12}/>
 <directionalLight position={[-2,5,6]} intensity={2.7} color="#ffe0c4" castShadow={quality==='high'} shadow-mapSize={[512,512]} shadow-bias={-.0002}/>
 <directionalLight position={[5,2,-1]} intensity={2.2} color="#89cfff"/><pointLight position={[-5,-1,0]} intensity={12} color="#36dcc6" distance={11}/><pointLight ref={light} distance={9}/>
 <Environment files={graphics.environment} environmentIntensity={.55} environmentRotation={[0,.7,0]}/>
 <Atmosphere/><Ribbons/>
 <group ref={root}><HandModel/><FingertipLink/><OrbitalTrails/>{modules.map((module,index)=><GlassCard key={module.id} module={module} index={index} onOpenModule={onOpenModule}/>)}<ModuleEffects/></group>
 {quality==='high'&&moduleView===0&&<Suspense fallback={null}><CinematicEffects/></Suspense>}</>;
}
export default function Scene({onFailure,onOpenModule}:{onFailure:()=>void;onOpenModule:(slug:string)=>void}){
 const quality=useNavigation(s=>s.quality),moduleView=useNavigation(s=>s.moduleView);const [visible,setVisible]=useState(!document.hidden);
 useEffect(()=>{const change=()=>setVisible(!document.hidden);document.addEventListener('visibilitychange',change);return()=>document.removeEventListener('visibilitychange',change);},[]);
 return <div className={`scene cinematic-scene ${moduleView===1?'is-module-view':''}`} aria-hidden="true"><Canvas camera={{position:[0,0,14],fov:38,near:.1,far:40}} dpr={[1,qualitySettings[quality].dpr]} shadows={quality==='high'} frameloop={visible?'always':'never'} gl={{antialias:true,alpha:true,powerPreference:'high-performance',toneMapping:ACESFilmicToneMapping,toneMappingExposure:1.05,outputColorSpace:SRGBColorSpace}} onCreated={({gl})=>{gl.domElement.addEventListener('webglcontextlost',onFailure,{once:true});}}><Suspense fallback={null}><World onOpenModule={onOpenModule}/></Suspense></Canvas></div>;
}