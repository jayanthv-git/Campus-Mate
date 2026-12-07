import { useMemo } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CatmullRomCurve3, TubeGeometry, Vector3, MeshPhysicalMaterial, BufferGeometry } from 'three';
import type { CampusModule } from '../../config/modules';
const cache=new Map<string,BufferGeometry>();
const pearl=new MeshPhysicalMaterial({color:'#f0f4ff',metalness:.68,roughness:.22,clearcoat:1,envMapIntensity:1.2});
/** Rounded solid strokes cast real highlights; labels remain a separate sharp texture. */
export function DimensionalIcon({module}:{module:CampusModule}){
 const geometry=useMemo(()=>{
  if(cache.has(module.id))return cache.get(module.id)!;
  const svg=renderToStaticMarkup(<module.icon size={24} strokeWidth={1.5}/>);
  const paths=new SVGLoader().parse(svg).paths;
  const parts:BufferGeometry[]=[];
  for(const path of paths)for(const sub of path.subPaths){
   const p=sub.getPoints(10).map(v=>new Vector3((v.x-12)*.037,(12-v.y)*.037,0));
   if(p.length<2)continue;
   parts.push(new TubeGeometry(new CatmullRomCurve3(p),Math.max(12,p.length*2),.021,7,false));
  }
  const merged=mergeGeometries(parts);parts.forEach(p=>p.dispose());cache.set(module.id,merged);return merged;
 },[module]);
 return <mesh geometry={geometry} material={pearl} dispose={null} position={[0,.17,.22]} castShadow/>;
}