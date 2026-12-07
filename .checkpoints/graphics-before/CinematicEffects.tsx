import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector2 } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
export default function CinematicEffects(){
 const {gl,scene,camera,size}=useThree();
 const {composer,bloom,output}=useMemo(()=>{
 const composer=new EffectComposer(gl);const bloom=new UnrealBloomPass(new Vector2(256,256),.16,.55,1.15);const output=new OutputPass();
 composer.addPass(new RenderPass(scene,camera));composer.addPass(bloom);composer.addPass(output);return {composer,bloom,output};
 },[gl,scene,camera]);
 useEffect(()=>{composer.setPixelRatio(Math.min(gl.getPixelRatio(),1.5));composer.setSize(size.width,size.height);},[composer,gl,size]);
 useEffect(()=>()=>{bloom.dispose();output.dispose();composer.dispose();},[composer,bloom,output]);
 useFrame((_,delta)=>composer.render(delta),1);
 return null;
}
