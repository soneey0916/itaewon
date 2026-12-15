import {seeded} from './random.mjs?v=compact-tunnels-3';
import {representativeDoor,DOOR_ASSETS} from './door-registry.mjs?v=door-network-1';
import {route} from './terrain.mjs?v=d-three-plans-2';
import {landingWallSegments} from './stair-boundaries.mjs?v=junctions-1';

// A bidirectional 60-scene ring plus a third cross-cut. 11 is coprime to 60:
// every registered scene is reachable without an imposed chapter sequence.
export function doorDestinations(state,floating=false){
 if(state.story>5)return null;
 if(floating&&state.story===0&&state.room===0){const rand=seeded('A-floating-portals:'+state.seed),rooms=Array.from({length:9},(_,i)=>i+1);for(let i=rooms.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[rooms[i],rooms[j]]=[rooms[j],rooms[i]];}return rooms.slice(0,3).map(room=>({story:0,room,seed:state.seed}));}
 const index=state.story*10+state.room;
 return [11,-11,23].map(offset=>{const n=(index+offset+60)%60;return{story:Math.floor(n/10),room:n%10,seed:state.seed}});
}
export function connectDoors(plan){
 const targets=doorDestinations(plan.state,plan.layout.floatingDoors);if(!targets)return plan;
 const L=plan.layout,slots=plan.doors.map(d=>({node:d.node,x:d.x,y:d.y,z:d.z,yaw:d.yaw})),occupied=new Set(slots.map(d=>d.node));
 const candidates=L.nodes.filter(n=>!occupied.has(n.id)).sort((a,b)=>route(L,0,b.id).length-route(L,0,a.id).length);
 while(slots.length<3){
  const n=L.maze&&!occupied.has(0)?(occupied.add(0),L.nodes[0]):candidates.shift();if(!n)throw Error('Not enough door landings');
  const e=L.edges.find(e=>e.a===n.id||e.b===n.id),other=L.nodes[e.a===n.id?e.b:e.a],yaw=Math.atan2(other.x-n.x,other.z-n.z),inset=Math.min(1.05,Math.min(n.w,n.d)*.3);
  slots.push({node:n.id,x:n.x-Math.sin(yaw)*inset,y:n.y,z:n.z-Math.cos(yaw)*inset,yaw});
 }
 // Mount portals on unused landing sides so a third exit does not obstruct
 // the through-route between stair flights.
 for(const slot of slots){
  const n=L.nodes[slot.node],s=landingWallSegments(L,n,[]).filter(s=>s.w>.1).sort((a,b)=>b.w-a.w)[0];
  if(s){slot.x=(s.a.x+s.b.x)/2;slot.z=(s.a.z+s.b.z)/2;slot.yaw=Math.atan2(n.x-slot.x,n.z-slot.z);}
 }
 if(plan.pilot===2){const slot=slots.find(d=>d.node===1),n=L.nodes[1];if(slot){slot.x=n.x;slot.z=n.z-n.d/2;slot.yaw=0;}}
 plan.doors=targets.map((target,branch)=>({...slots[branch],...target,branch,asset:representativeDoor(target.story,target.room),nonlinear:true}));
 plan.representativeDoor=representativeDoor(plan.state.story,plan.state.room);
 plan.visualNarrative=true;
 plan.decorativeDoors=[];
 for(const n of L.floatingDoors?[]:[L.nodes[0],L.nodes.at(-1)]){
  const segment=landingWallSegments(L,n,plan.doors).filter(s=>s.w>1.4).sort((a,b)=>b.w-a.w)[0];if(!segment)continue;
  const reserve=DOOR_ASSETS.find(a=>a.area==='ABCDEF'[plan.state.story]&&a.role==='reserve');
  plan.decorativeDoors.push({asset:plan.decorativeDoors.length?(reserve||plan.representativeDoor):plan.representativeDoor,x:(segment.a.x+segment.b.x)/2,y:n.y,z:(segment.a.z+segment.b.z)/2,yaw:Math.atan2(-(segment.b.z-segment.a.z),segment.b.x-segment.a.x),node:n.id});
 }
 const assets=[plan.representativeDoor,...plan.decorativeDoors.map(d=>d.asset)];
 for(const asset of assets)if(!plan.backgroundAssets.some(a=>a.id===asset.id))plan.backgroundAssets.push(asset);
 plan.ids=[...new Set([...plan.ids,...assets.map(a=>a.id),...plan.doors.map(d=>d.asset.id)])];
 return plan;
}
