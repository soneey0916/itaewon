import {pointOnEdge} from './stair-path.mjs?v=junctions-1';
import {mazeEnclosure} from './maze-enclosure.mjs?v=sealed-maze-1';
export function anchorDoors(plan){
 const L=plan.layout,used=[],flights=L.maze?L.edges.filter(e=>e.vertical).flatMap(e=>{const count=Math.max(2,Math.ceil(e.track.length/.3));return Array.from({length:count+1},(_,i)=>({...pointOnEdge(e,i/count),radius:e.width*.55+.12}))}):[];
 for(const door of [...plan.doors,...(plan.decorativeDoors||[])]){
  if(!L.maze){door.needsWallBacking=true;door.wallMounted=true;continue}
  const candidates=[];for(const n of L.nodes){for(const s of mazeEnclosure(L,n)){const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,len=Math.hypot(dx,dz);if(len<2.15)continue;const x=(s.a.x+s.b.x)/2,z=(s.a.z+s.b.z)/2,sign=(-dz*(n.x-x)+dx*(n.z-z))>=0?1:-1,nx=-dz/len*sign,nz=dx/len*sign;if(used.some(p=>Math.hypot(x-p.x,z-p.z)<2.1&&Math.abs(n.y-p.y)<3))continue;if(flights.some(p=>{const dx=p.x-x,dz=p.z-z,along=dx*nx+dz*nz,across=dx*nz-dz*nx;return p.y>=n.y-.2&&p.y<=n.y+2.9&&along>-.2-p.radius&&along<.9+p.radius&&Math.abs(across)<1.05+p.radius}))continue;candidates.push({x,z,y:n.y,node:n.id,yaw:Math.atan2(nx,nz),score:(n.id===door.node?0:100)+Math.hypot(x-door.x,z-door.z)});}}
  candidates.sort((a,b)=>a.score-b.score);const found=candidates[0];if(!found)throw Error('No full wall for door '+door.asset?.name);Object.assign(door,found,{wallMounted:true});used.push(found);
 }
 return plan;
}
