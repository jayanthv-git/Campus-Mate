import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, ShaderMaterial, Vector2, BufferGeometry, Float32BufferAttribute, Points } from 'three';
import { graphics } from '../../config/graphics';
import { pointer, sceneMotion, runtime } from '../../config/scene';
import { modules } from '../../config/modules';
import { useNavigation } from '../../stores/navigationStore';
import { screenVertex, atmosphereFragment } from '../../shaders/atmosphere';
export function Atmosphere(){
 const mat=useRef<ShaderMaterial>(null!);const dust=useRef<Points>(null!);const quality=useNavigation(s=>s.quality);
 const target=useMemo(()=>({pointer:new Vector2(),color:new Color()}),[]);
 const uniforms=useMemo(()=>({time:{value:0},pointer:{value:new Vector2()},accent:{value:new Color('#865cff')},strength:{value:1}}),[]);
 const geometry=useMemo(()=>{const g=new BufferGeometry();const p=[];for(let i=0;i<100;i++){const r=(Math.sin(i*127.1)*43758.5)%1;p.push(Math.sin(i*12.3)*11,Math.cos(i*23.7)*6,-4-Math.abs(r)*6);}g.setAttribute('position',new Float32BufferAttribute(p,3));return g;},[]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame((_,dt)=>{const m=mat.current;m.uniforms.time.value=graphics.time;m.uniforms.pointer.value.lerp(target.pointer.set(runtime.reduced?0:pointer.x,runtime.reduced?0:pointer.y),Math.min(dt*2,1));m.uniforms.accent.value.lerp(target.color.set(modules[useNavigation.getState().activeIndex].color),Math.min(dt*2,1));m.uniforms.strength.value=(.4+.6*sceneMotion.light)*(1-sceneMotion.moduleView*.65);dust.current.rotation.z=Math.sin(graphics.time*.025)*.02;});
 return <group><mesh position={[0,0,-10]} scale={[32,20,1]}><planeGeometry/><shaderMaterial ref={mat} uniforms={uniforms} vertexShader={screenVertex} fragmentShader={atmosphereFragment} depthWrite={false}/></mesh><points ref={dust} geometry={geometry} visible={quality!=='low'}><pointsMaterial color="#bdd9ee" size={.016} transparent opacity={.32} depthWrite={false}/></points></group>;
}