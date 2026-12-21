import {propDimensions} from './prop-dimensions.mjs';
import {mazeEnclosure} from './maze-enclosure.mjs?v=sealed-maze-1';
import {blocksDoorApproach} from './door-clearance.mjs?v=door-depth-run-2';
export function curateMazeProps(plan){
 if(!plan.layout.maze)return plan;
 const occupied=[],L=plan.layout,area=plan.state.story,room=plan.state.room;
 for(const [i,p]of plan.props.entries()){
  const {w,h,door}=propDimensions(p,plan.state),floor=/plant|planter|chair|table|bin|bottle|cabinet/.test(p.asset.name),lift=door?.02:area===4?1.0+(i%3)*.34:floor?.04:area===0?1.5+(i%2)*.45:.65+(i%3)*.38;
  const nodes=[L.nodes[p.node],...L.nodes.filter(n=>n.id!==p.node)],candidates=[];
  for(const n of nodes){for(const s of mazeEnclosure(L,n)){const len=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z);if(len<w+.25)continue;for(const t of [.5,.26,.74]){const x=s.a.x+(s.b.x-s.a.x)*t,z=s.a.z+(s.b.z-s.a.z)*t,side=(-(s.b.z-s.a.z)*(n.x-x)+(s.b.x-s.a.x)*(n.z-z))>=0?1:-1,dx=-(s.b.z-s.a.z)/len*side,dz=(s.b.x-s.a.x)/len*side,px=x+dx*.13,pz=z+dz*.13,y=n.y+lift;if(blocksDoorApproach(plan,px,pz,y,w,h)||occupied.some(q=>Math.abs(q.y-y)<1.5&&Math.hypot(q.x-px,q.z-pz)<(q.w+w)/2+.2))continue;candidates.push({node:n.id,x:px,y,z:pz,rotation:Math.atan2(dx,dz),wallMounted:true,w,score:(n.id===p.node?0:100)+Math.abs(t-.5)+(area%2?Math.abs(s.b.x-s.a.x):Math.abs(s.b.z-s.a.z))*.1});}}if(candidates.length)break;}
  candidates.sort((a,b)=>a.score-b.score);if(candidates.length){Object.assign(p,candidates[(room+i)%Math.min(2,candidates.length)]);occupied.push(p)}
 }
 plan.propComposition=area===4?'벽면에 겹겹이 붙은 생활의 기록':area===0?'높은 벽면의 간판 리듬':area===2?'벽 가장자리에 모인 정원':'벽의 면을 따라 묶인 사진 조각';return plan;
}
