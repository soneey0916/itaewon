import {anchorDoors} from './door-wall-anchor.mjs?v=anchored-doors-local-1';
import {curateMazeProps} from './prop-composition.mjs?v=uncropped-portrait-2';
import {MATERIAL_PHOTOGRAPHS} from './room-materials.mjs?v=varied-materials-1';
import {DOOR_ASSETS} from './door-registry.mjs?v=door-network-1';
import {clearDoorApproaches} from './door-clearance.mjs?v=door-depth-run-2';
import {connectDoors} from './door-network.mjs?v=restore-courtyard-1';
import {isPilot,pilotPlan} from './pilot-designs.mjs?v=courtyard-materials-1';
import {makeTerrain,placeDoors,route}from './terrain.mjs?v=uncropped-portrait-2';
import {PROFILES,ownership}from './profiles.mjs?v=compact-tunnels-3';
import {seeded}from './random.mjs?v=compact-tunnels-3';
import {storyProps}from './narrative.mjs?v=compact-tunnels-3';
export {seeded}from './random.mjs?v=compact-tunnels-3';
export const STORIES=PROFILES;
export function normalizeState(input={}){const story=Math.max(0,Math.min(9,Math.floor(Number(input.story)||0))),room=Math.max(0,Math.min(9,Math.floor(Number(input.room)||0)));return{story,room,seed:String(input.seed||'itaewon').slice(0,60)}}
export function destination(state,branch){const s=normalizeState(state);if(branch>0&&s.room>0)return{...s,room:s.room-1};return s.room===9?{...s,story:(s.story+1)%10,room:0}:{...s,room:s.room+1}}
function makeLegacyPlan(catalog,state){const s=normalizeState(state),profile=PROFILES[s.story];if(s.story===0&&s.room===0)return pilotPlan(catalog,s,profile);const rand=seeded(`${s.seed}:${s.story}:${s.room}`),owners=ownership(catalog),pool=catalog.filter(a=>owners.get(a.id)===s.story),used=new Set(),pick=(type,pattern)=>{const candidates=pool.filter(a=>!used.has(a.id)&&(!type||a.type===type)&&(!pattern||pattern.test(a.name)));if(!candidates.length)return null;const a=candidates[Math.floor(rand()*candidates.length)];used.add(a.id);return a};
 const layout=makeTerrain(s),positions=placeDoors(layout,s,s.room===0?1:2).sort((a,b)=>route(layout,0,b.node).length-route(layout,0,a.node).length||b.y-a.y),doors=positions.map((p,branch)=>({asset:pick('door'),branch,...destination(s,branch),...p}));
 const keys=[];const core=pick(null,profile.signature);if(core&&core.type!=='door')keys.push(core);for(let i=keys.length;i<4;i++){const choices=pool.filter(a=>!used.has(a.id)&&!['door','wall','stairs','canopy','ground'].includes(a.type));if(!choices.length)break;const a=choices[Math.floor(rand()*choices.length)];used.add(a.id);keys.push(a)}
 const walls=[];for(let i=0;i<4;i++){const a=pick('wall')||pick('sign');if(a)walls.push(a)}const stairs=pool.filter(a=>a.type==='stairs'&&!used.has(a.id));stairs.forEach(a=>used.add(a.id));const canopies=profile.canopy==='open'?[]:pool.filter(a=>a.type==='canopy'&&!used.has(a.id));canopies.forEach(a=>used.add(a.id));const horizon=pick('wall')||pick('sign'),skyMark=pick('hanging');
 const props=storyProps(keys,layout,doors[0],s);for(const a of pool.filter(a=>!used.has(a.id)&&!['door','wall','stairs','canopy','ground'].includes(a.type))){used.add(a.id);const i=props.length,n=layout.nodes[i%layout.nodes.length],angle=Math.floor(i/layout.nodes.length)*2.4+rand()*.5,r=Math.min(n.w,n.d)*(.29+rand()*.10);props.push({asset:a,node:n.id,x:n.x+Math.cos(angle)*r,y:n.y,z:n.z+Math.sin(angle)*r,rotation:-angle-Math.PI/2,size:.8+rand()*1.6,lift:rand()})}
 const backgroundAssets=pool.filter(a=>!used.has(a.id)&&['door','canopy'].includes(a.type));if(layout.authoredD)for(const name of ['020-brick-backwall-module','015-left-window-module','034-ivy-brick-wall-module','045-graffiti-shutter-window','019-sliding-window','018-colorful-shop-window']){const a=catalog.find(a=>a.name===name);if(a&&!backgroundAssets.some(b=>b.id===a.id))backgroundAssets.push(a)}if(layout.floatingDoors)backgroundAssets.push(...DOOR_ASSETS.filter(a=>a.area==='A'&&a.role==='representative'));backgroundAssets.forEach(a=>used.add(a.id));
 return{state:s,profile,layout,doors,walls,stairs,canopies,props,horizon,skyMark,backgroundAssets,ids:[...used],phase:rand()*Math.PI*2};
}

export function makePlan(catalog,state){const plan=connectDoors(makeLegacyPlan(catalog,state));if(plan.layout.maze)plan.materialAssets=MATERIAL_PHOTOGRAPHS.map(name=>{const a=catalog.find(a=>a.name===name);if(!a)throw Error('Missing wall photograph: '+name);return a;});for(const d of plan.doors){const target=makeLegacyPlan(catalog,{story:d.story,room:d.room,seed:plan.state.seed});d.previewAssets=[target.stairs[0],target.walls[0],target.props.find(p=>/plant|tree|neon|sign|pipe/.test(p.asset.name))?.asset||target.props[0]?.asset].filter(Boolean)}return curateMazeProps(clearDoorApproaches(anchorDoors(plan)))}
