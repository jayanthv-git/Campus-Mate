import { useMemo, useRef, useEffect } from 'react';
import { Billboard, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Group, Mesh, MeshPhysicalMaterial, Vector3, Quaternion, Object3D, Euler, MathUtils, CanvasTexture, SRGBColorSpace, ShaderMaterial, Color, PointLight, RepeatWrapping } from 'three';
import { pointer, runtime, sceneMotion } from '../../config/scene';
import { graphics } from '../../config/graphics';
import { screenVertex, rayFragment } from '../../shaders/atmosphere';
import { modules } from '../../config/modules';
import { useNavigation } from '../../stores/navigationStore';
const q=new Quaternion(),wristQ=new Quaternion(),euler=new Euler(),zAxis=new Vector3(0,0,1),tipPosition=new Vector3(),accentColor=new Color();
function skinMaps(){
 const base=document.createElement('canvas'),rough=document.createElement('canvas');base.width=base.height=rough.width=rough.height=256;
 const b=base.getContext('2d')!,r=rough.getContext('2d')!,bi=b.createImageData(256,256),ri=r.createImageData(256,256);
 for(let i=0;i<65536;i++){const n=(Math.sin(i*127.1)*43758.5453)%1;const broad=Math.sin(i%256*.09)*Math.cos(Math.floor(i/256)*.11);bi.data.set([207+n*5+broad*4,151+n*4+broad*3,121+n*3+broad*2,255],i*4);const v=181+n*22;ri.data.set([v,v,v,255],i*4);}
 b.putImageData(bi,0,0);r.putImageData(ri,0,0);const map=new CanvasTexture(base),detail=new CanvasTexture(rough);map.colorSpace=SRGBColorSpace;detail.wrapS=detail.wrapT=RepeatWrapping;detail.repeat.set(3,3);return {map,detail};
}
export function HandModel(){
 const {scene}=useGLTF(graphics.hand.path);const root=useRef<Group>(null!);const halo=useRef<Group>(null!);const ray=useRef<ShaderMaterial>(null!);const light=useRef<PointLight>(null!);
 const {model,material,bones,tip,maps}=useMemo(()=>{
 const model=clone(scene),maps=skinMaps();const material=new MeshPhysicalMaterial({map:maps.map,color:'#fff1e5',metalness:0,roughness:.86,roughnessMap:maps.detail,bumpMap:maps.detail,bumpScale:.00012,clearcoat:.025,specularIntensity:.2,envMapIntensity:.55});
 material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight += vec3(.11,.027,.012) * pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.0);\n#include <opaque_fragment>');};
 model.traverse(o=>{if(o instanceof Mesh){o.material=material;o.geometry=o.geometry.clone();const positions=o.geometry.attributes.position;for(let i=0;i<positions.count;i++){const z=positions.getZ(i);if(z>-.060){const amount=Math.pow((z+.060)/.0355,1.35);positions.setZ(i,z+amount*.28);}}o.geometry.computeVertexNormals();o.castShadow=true;o.receiveShadow=true;}});
 model.updateMatrixWorld(true);const wrist=model.getObjectByName(graphics.hand.root)!;const origin=wrist.getWorldPosition(new Vector3());model.position.sub(origin);
 const bones:{bone:Object3D;base:Quaternion;phase:number}[]=[];
 for(const [fi,finger] of ['middle','ring','pinky'].entries())for(let i=1;i<=3;i++){const bone=model.getObjectByName(`${finger}_0${i}_r`);if(!bone)continue;bone.quaternion.multiply(new Quaternion().setFromAxisAngle(zAxis,-(i===1?.65:1.03)-fi*.08));bones.push({bone,base:bone.quaternion.clone(),phase:fi+i*.2});}
 const tip=model.getObjectByName(graphics.hand.tip)!;
 return {model,material,bones,tip,maps};
 },[scene]);
 const rayUniforms=useMemo(()=>({time:{value:0},pulse:{value:0},accent:{value:new Color('#b1d8ff')}}),[]);
 useEffect(()=>()=>{material.dispose();maps.map.dispose();maps.detail.dispose();model.traverse(o=>{if(o instanceof Mesh)o.geometry.dispose();});},[material,maps,model]);
 useFrame((_,delta)=>{
 const d=Math.min(delta,.05),still=runtime.reduced||runtime.paused,px=still?0:pointer.x,py=still?0:pointer.y,mv=sceneMotion.moduleView;
 root.current.position.set(MathUtils.damp(root.current.position.x,-.72+px*.1+mv*.6,4,d),-3.5-(1-sceneMotion.hand)*3-mv*1.3+Math.sin(graphics.time*.65)*.025,.5);
 euler.set(Math.PI/2+.06+py*.045,-.08+px*.055,.00+px*.025+Math.sin(sceneMotion.orbit)*.04);wristQ.setFromEuler(euler);root.current.quaternion.slerp(wristQ,1-Math.exp(-5*d));
 for(const {bone,base,phase} of bones){q.setFromAxisAngle(zAxis,Math.sin(graphics.time*.7+phase)*.022+graphics.pulse*.045);q.premultiply(base);bone.quaternion.slerp(q,1-Math.exp(-5*d));}
 root.current.updateWorldMatrix(true,true);const p=tipPosition.set(...graphics.hand.tipOffset);tip.localToWorld(p);graphics.fingertip.copy(p);halo.current.parent!.worldToLocal(p);halo.current.position.copy(p);
 halo.current.scale.setScalar(sceneMotion.light*(1-mv*.7));ray.current.uniforms.time.value=graphics.time;ray.current.uniforms.pulse.value=graphics.pulse;ray.current.uniforms.accent.value.lerp(accentColor.set(modules[useNavigation.getState().activeIndex].color),d*3);
 light.current.intensity=(2.5+graphics.pulse*6)*sceneMotion.light;
 });
 return <><group ref={root} rotation={[Math.PI/2,0,0]} scale={graphics.hand.scale}><primitive object={model}/></group><group ref={halo}><pointLight ref={light} color="#ffdfb4" distance={4} decay={2}/><Billboard><mesh><planeGeometry args={[3.4,3.4]}/><shaderMaterial ref={ray} uniforms={rayUniforms} vertexShader={screenVertex} fragmentShader={rayFragment} transparent depthWrite={false}/></mesh></Billboard><mesh><sphereGeometry args={[.026,12,12]}/><meshBasicMaterial color="#fff4df" toneMapped={false}/></mesh></group></>;
}