import { Vector3 } from 'three';
/** Art direction lives separately from functional module metadata and navigation. */
const assetBase = import.meta.env?.BASE_URL ?? '/';
export const graphics = {
  time:0, pulse:0, fingertip:new Vector3(0,-.8,1.5),
  environment:`${assetBase}textures/studio-small-09.hdr`,
  hand:{path:`${assetBase}models/hand-anatomical.glb`,scale:18.5,root:'hand_r',tip:'index_03_r',tipOffset:[0,.022,0] as [number,number,number]},
  palette:{background:'#05060c',warm:'#ffdbc0',rim:'#89cfff',teal:'#36dcc6'},
};
export function orbitalTarget(index:number,count:number,angle:number,time:number){
 const a=index/count*Math.PI*2+angle,front=Math.cos(a),side=Math.sin(a);
 return {x:side*(4.25+.18*Math.sin(index*2.4)), y:-.75+front*1.35+.22*Math.sin(a*3)+Math.sin(time*.48+index*1.7)*.075,
 z:front*1.8-.5+Math.sin(time*.3+index)*.12,front,side};
}
export function initialQuality(): 'low'|'balanced'|'high' {
 if(typeof navigator==='undefined')return 'balanced';
 const memory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory;
 return (memory&&memory<=4)||navigator.hardwareConcurrency<=4?'low':'balanced';
}
