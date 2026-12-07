import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
await mkdir('.taste-skill',{recursive:true});
await build({stdin:{contents:"export {useNavigation} from './src/stores/navigationStore'; export {runtime,sceneMotion} from './src/config/scene'; export {modules} from './src/config/modules';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'.taste-skill/navigation-test.mjs'});
const {useNavigation, runtime, sceneMotion, modules}=await import('../.taste-skill/navigation-test.mjs');
const wait=()=>new Promise(r=>setTimeout(r,60));
runtime.reduced=true;
test('all eleven module destinations and identifiers are unique',()=>{assert.equal(modules.length,11);assert.equal(new Set(modules.map(m=>m.slug)).size,11);assert.equal(modules.filter(m=>m.signature).length,3);for(const m of modules){assert.equal(m.features.length,3);assert.ok(m.description&&m.color&&m.icon);}});
test('navigation locks, wraps, survives interruption and settles at the correct orbit',async()=>{
 const state=()=>useNavigation.getState();state().setReady();state().select(0,true);await wait();
 state().step(-1);assert.equal(state().activeIndex,10);state().step(-1);assert.equal(state().activeIndex,10,'rapid input is locked');await wait();assert.equal(state().transitioning,false);
 assert.ok(Math.abs(sceneMotion.orbit-2*Math.PI/11)<.0001,'wrap uses the shortest arc');
 state().step(1);await wait();assert.equal(state().activeIndex,0);assert.ok(Math.abs(sceneMotion.orbit)<.0001);
 state().select(4);state().select(8,true);await wait();assert.equal(state().selectedModule,'ai-campus-assistant');assert.equal(state().interaction,'idle');assert.ok(Math.abs(sceneMotion.orbit-state().targetOrbitalRotation)<.00001);
 for(let i=0;i<11;i++){state().step(1);await wait();}assert.equal(state().activeIndex,8,'full revolution returns to initial module');
 state().setSection(1);await wait();assert.equal(sceneMotion.section,1);state().setSection(0);await wait();assert.equal(sceneMotion.section,0);
});
