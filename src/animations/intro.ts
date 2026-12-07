import gsap from 'gsap';
import { sceneMotion, runtime } from '../config/scene';
import { useNavigation } from '../stores/navigationStore';
let timeline:gsap.core.Timeline|undefined;
export function skipIntro(){ timeline?.kill(); Object.assign(sceneMotion,{reveal:1,hand:1,light:1});useNavigation.getState().setReady();sessionStorage.setItem('campusmate-intro','seen'); }
export function playIntro(){
 if(useNavigation.getState().ready)return;
 if(runtime.reduced || sessionStorage.getItem('campusmate-intro')){skipIntro();return;}
 timeline=gsap.timeline({onComplete:skipIntro})
 .to(sceneMotion,{light:1,duration:.65})
 .to(sceneMotion,{hand:1,duration:1.6,ease:'power3.out'},.2)
 .to(sceneMotion,{reveal:1,duration:1.5,ease:'power2.out'},.75);
 return ()=>{timeline?.kill();};
}
