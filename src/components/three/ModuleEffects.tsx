import { useMemo, useRef, useEffect } from 'react';
import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Group, Vector3, CatmullRomCurve3, BufferGeometry, Float32BufferAttribute, Line as ThreeLine, LineBasicMaterial } from 'three';
import { useNavigation } from '../../stores/navigationStore';
import { modules } from '../../config/modules';
import { graphics } from '../../config/graphics';
import { sceneMotion } from '../../config/scene';
export function OrbitalTrails(){
 const ref=useRef<Group>(null!);const dot=useRef<Group>(null!);const quality=useNavigation(s=>s.quality);
 const points=useMemo(()=>Array.from({length:150},(_,i)=>{const a=i/149*Math.PI*2;return new Vector3(Math.sin(a)*4.65,-1+Math.cos(a)*1.45,Math.cos(a)*1.6-.8);}),[]);
 useFrame(()=>{ref.current.rotation.z=Math.sin(graphics.time*.08)*.025;ref.current.visible=sceneMotion.moduleView<.8;const a=-sceneMotion.orbit+graphics.time*.12;dot.current.position.set(Math.sin(a)*4.65,-1+Math.cos(a)*1.45,Math.cos(a)*1.6-.8);});
 return <group ref={ref}><Line points={points} color="#8badcd" transparent opacity={.13} lineWidth={.6}/>{quality!=='low'&&<Line points={points.map(p=>[p.x*1.09,p.y-.25,p.z-.6] as [number,number,number])} color="#a48dca" transparent opacity={.09} lineWidth={.5}/>}<group ref={dot}><mesh><sphereGeometry args={[.025,8,8]}/><meshBasicMaterial color="#a8eddf" toneMapped={false}/></mesh></group></group>;
}
export function ModuleEffects(){
 const index=useNavigation(s=>s.activeIndex),quality=useNavigation(s=>s.quality);const group=useRef<Group>(null!);const detail=useRef<Group>(null!);

 const color=modules[index].color;
 useFrame(()=>{if(!group.current)return;const t=graphics.time;if(detail.current){detail.current.rotation.y=index===8?t*.22:Math.sin(t*.5)*.09;detail.current.position.y=index===9?Math.sin(t*.8)*.08:Math.sin(t*.6+index)*.025;}group.current.position.set(.1,.65,1.2);group.current.rotation.z=Math.sin(t*.3)*.025;group.current.scale.setScalar((1-sceneMotion.moduleView)*sceneMotion.reveal*(.96+graphics.pulse*.04));});
 if(quality==='low')return null;
 const ring=(r:number,key:number)=><mesh key={key} rotation={[0,.18,0]}><torusGeometry args={[r,.006,5,64]}/><meshBasicMaterial color={color} transparent opacity={.26}/></mesh>;
 const node=(x:number,y:number,i:number)=><mesh key={i} position={[x,y,-.1]}><sphereGeometry args={[.035,8,8]}/><meshBasicMaterial color={color} toneMapped={false}/></mesh>;
 const bar=(x:number,y:number,h:number,i:number)=><mesh key={i} position={[x,y,0]}><boxGeometry args={[.045,h,.025]}/><meshBasicMaterial color={color} transparent opacity={.4}/></mesh>;
 let art;
 switch(index){
 case 0:art=<group position={[-1.1,-.6,0]}>{[.15,.27,.2,.38].map((h,i)=>bar(i*.13,0,h,i))}</group>;break;
 case 1:art=<group position={[-1.1,-.5,0]}><Line points={[[0,0,0],[.3,.15,0],[.6,.15,0],[.75,.45,0]]} color={color} lineWidth={1.3}/>{node(0,0,0)}{node(.75,.45,1)}</group>;break;
 case 2:art=<group position={[1,-.1,-.3]}>{ring(.28,0)}{ring(.42,1)}{node(.28,0,2)}</group>;break;
 case 3:art=<group position={[-1.1,0,-.2]}><Line points={[[0,0,0],[.3,.25,0],[.55,-.1,0],[0,0,0]]} color={color} transparent opacity={.3}/>{node(0,0,0)}{node(.3,.25,1)}{node(.55,-.1,2)}</group>;break;
 case 4:art=<group position={[.85,-.3,0]}><Line points={[[0,0,0],[.6,.12,0],[.5,.23,0]]} color={color}/><Line points={[[.6,-.18,0],[0,-.3,0],[.1,-.4,0]]} color={color}/></group>;break;
 case 5:art=<group position={[-1.0,0,-.3]}>{ring(.24,0)}{ring(.37,1)}<Line points={[[0,0,0],[.3,.3,0]]} color={color}/></group>;break;
 case 6:art=<group position={[1,-.1,0]}>{[.15,.35,.5,.28,.13].map((h,i)=>bar(i*.1,0,h,i))}</group>;break;
 case 7:art=<group position={[1,-.3,0]}>{[0,1,2].map(i=><mesh key={i} position={[i*.17,i*.1,0]} rotation={[.3,.5,.2]}><boxGeometry args={[.11,.11,.11]}/><meshStandardMaterial color={color} metalness={.6} roughness={.2}/></mesh>)}</group>;break;
 case 8:art=<group position={[1.1,0,-.4]}>{ring(.27,0)}<group rotation={[.6,.7,.2]}>{ring(.27,1)}</group>{node(0,0,3)}</group>;break;
 case 9:art=<group position={[-1.2,-.1,0]}>{[0,1,2].map(i=><Line key={i} points={new CatmullRomCurve3([new Vector3(i*.13,0,0),new Vector3(i*.13+.07,.17,0),new Vector3(i*.13,.35,0)]).getPoints(20)} color={color} transparent opacity={.28} lineWidth={1}/>)}</group>;break;
 default:art=<group position={[1,-.1,0]}>{[0,1,2,3,4].map(i=>node(Math.sin(i*2)*.3,Math.cos(i*2)*.3,i))}<Line points={[[0,-.4,0],[.1,0,0],[.3,.35,0]]} color="#36dcc6" transparent opacity={.3}/></group>;
 }
 return <group ref={group}><group ref={detail}>{art}</group></group>;
}

/** A short selection pulse connects the actual skeletal fingertip to the focal card. */
export function FingertipLink(){
 const group=useRef<Group>(null!);const start=useMemo(()=>new Vector3(),[]);
 const line=useMemo(()=>{const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(new Float32Array(24*3),3));return new ThreeLine(g,new LineBasicMaterial({color:'#d9f1ff',transparent:true,opacity:0,depthWrite:false}));},[]);
 useEffect(()=>()=>{line.geometry.dispose();line.material.dispose();},[line]);
 useFrame(()=>{if(!group.current.parent)return;start.copy(graphics.fingertip);group.current.parent.worldToLocal(start);const a=line.geometry.attributes.position;for(let i=0;i<24;i++){const t=i/23;a.setXYZ(i,start.x*(1-t),start.y*(1-t)+.1*t+Math.sin(t*Math.PI)*.06,start.z*(1-t)+1.4*t);}a.needsUpdate=true;line.material.opacity=graphics.pulse*.5*(1-sceneMotion.moduleView);line.visible=graphics.pulse>.01;});
 return <group ref={group}><primitive object={line}/></group>;
}