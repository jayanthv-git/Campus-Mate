import { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BufferGeometry, Float32BufferAttribute, Group, DoubleSide } from 'three';
import { graphics } from '../../config/graphics';
import { pointer, runtime, sceneMotion } from '../../config/scene';
import { useNavigation } from '../../stores/navigationStore';
function ribbonGeometry(side:number){
 const g=new BufferGeometry(),pos=[],uv=[],indices=[];const n=120;
 for(let i=0;i<=n;i++){const t=i/n;const y=-5+t*9,x=side*(6.8-Math.sin(t*Math.PI*2)*.7),z=-1+Math.sin(t*Math.PI*2+.7)*1.9,w=.18+Math.sin(t*Math.PI)*.35,twist=t*8;
 for(const sign of [-1,1]){pos.push(x+sign*w*Math.cos(twist),y,z+sign*w*Math.sin(twist));uv.push(t,(sign+1)/2);}if(i<n){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}}
 g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
export function Ribbons(){
 const group=useRef<Group>(null!);const size=useThree(s=>s.size);const quality=useNavigation(s=>s.quality);const geometries=useMemo(()=>[ribbonGeometry(-1),ribbonGeometry(1)],[]);
 useEffect(()=>()=>geometries.forEach(g=>g.dispose()),[geometries]);
 useFrame(()=>{group.current.scale.x=size.width<700?.42:size.width/size.height<1.35?.75:1;group.current.rotation.y=Math.sin(graphics.time*.15)*.055+(runtime.reduced?0:pointer.x*.02);group.current.position.y=Math.sin(graphics.time*.2)*.1;group.current.visible=sceneMotion.moduleView<.9;});
 return <group ref={group}>{geometries.map((g,i)=><mesh key={i} geometry={g}><meshPhysicalMaterial color={i?'#7c9dba':'#8cbaa9'} metalness={.22} roughness={.085} transmission={quality==='high'?.3:0} thickness={.08} transparent opacity={quality==='low'?.12:.28} clearcoat={1} iridescence={quality==='low'?0:1} iridescenceIOR={1.35} iridescenceThicknessRange={[120,420]} envMapIntensity={2.4} side={DoubleSide}/></mesh>)}</group>;
}