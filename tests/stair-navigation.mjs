import {landingJunctions,junctionContains} from '../landing-junctions.mjs';
import {supportAt} from '../terrain.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {makePlan} from '../world-model.mjs';
import {pointOnEdge,moveOnTerrain,walkRoute} from '../terrain.mjs';
import {edgeWidth} from '../stair-path.mjs';
import {stairSections,landingWallSegments} from '../stair-boundaries.mjs';
const catalog=JSON.parse(fs.readFileSync(new URL('../catalog.json',import.meta.url)));
const failures=[];let traversals=0;
for(let story=0;story<10;story++)for(let room=0;room<10;room++){
 const plan=makePlan(catalog,{story,room});
 for(const edge of plan.layout.floorRect?[]:plan.layout.edges)for(const lane of [-.65,0,.65])for(const reverse of [false,true]){
  let from;
  for(let i=0;i<=edge.treads*3;i++){
   const t=reverse?1-i/(edge.treads*3):i/(edge.treads*3),p=pointOnEdge(edge,t),a=pointOnEdge(edge,Math.max(0,t-.001)),b=pointOnEdge(edge,Math.min(1,t+.001)),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1,w=edgeWidth(edge,t)*lane/2,next={x:p.x-dz/len*w,y:p.y,z:p.z+dx/len*w};
   if(from){const moved=moveOnTerrain(plan.layout,from,next.x,next.z,[]);if(!moved){failures.push({story,room,edge:edge.id,lane,reverse,t});break}from=moved}else from=next;
  }
  traversals++;
 }
}
console.log(JSON.stringify({traversals,failures:failures.length,examples:failures.slice(0,10)}));
const pilot=makePlan(catalog,{story:0,room:0});
for(const edge of pilot.layout.edges){
 const sections=stairSections(edge);assert.equal(sections.length,edge.treads+1);
 const from={...pointOnEdge(edge,.5),support:{kind:'stairs',edge:edge.id}};
 const path=walkRoute(pilot.layout,from,pilot.doors[0].node);assert(path.length>2);assert(Math.hypot(path[1].x-from.x,path[1].z-from.z)<.35,'mid-flight route jumps to landing');
}
// Maze landings carry free-standing objects; curated pilots still mount theirs on walls.
for(const p of pilot.props){const n=pilot.layout.nodes[p.node],segments=landingWallSegments(pilot.layout,n,pilot.doors);if(pilot.layout.maze)assert(n&&Math.abs(p.x-n.x)<=n.w/2&&Math.abs(p.z-n.z)<=n.d/2&&Math.abs(p.y-n.y)<.01,'maze object left its landing');else if(!pilot.courtyard)assert(segments.some(s=>s.w>1.5),'no safe wall mount');else assert(n&&p.note.assetId,'curated clue lost its mounting node');}
assert.equal(failures.length,0,'stair route blocked');

let junctions=0;for(let story=0;story<10;story++)for(let room=0;room<10;room++){const plan=makePlan(catalog,{story,room});for(const patch of landingJunctions(plan.layout)){const x=patch.points.reduce((s,p)=>s+p.x,0)/patch.points.length,z=patch.points.reduce((s,p)=>s+p.z,0)/patch.points.length;assert(junctionContains(patch.points,x,z));assert(supportAt(plan.layout,x,z,patch.y),'junction has no walking support');const n=plan.layout.nodes[patch.node];assert(Math.abs(x-n.x)>=n.w/2-1e-6||Math.abs(z-n.z)>=n.d/2-1e-6,'junction overlaps existing floor');junctions++;}}console.log('Supported, non-overlapping landing patches:',junctions);
